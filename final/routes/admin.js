const express = require('express');
const bcrypt = require('bcryptjs');
const Product = require('../models/Product');
const Counter = require('../models/Counter');
const requireAdmin = require('../middleware/requireAdmin');
const { notFound } = require('./pages');
const { text } = require('../lib/shop');

const router = express.Router();

// Renders an admin page with the shared header and any waiting flash messages
function show(req, res, view, data) {
  res.locals.showLogout = Boolean(req.session.isAdmin);
  res.render('admin/' + view, {
    page: 'admin',
    breadcrumb: 'HOME / ADMIN',
    messages: { success: req.flash('success'), error: req.flash('error') },
    ...data
  });
}

router.get('/login', (req, res) => {
  if (req.session.isAdmin) return res.redirect('/admin/products');
  show(req, res, 'login', { title: 'Admin login' });
});

router.post('/login', async (req, res, next) => {
  try {
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    // ADMIN_PASSWORD holds a bcrypt hash, never the password itself
    const matches = await bcrypt.compare(password, process.env.ADMIN_PASSWORD || '');

    if (!matches) {
      req.flash('error', 'Wrong password');
      res.status(401);
      return show(req, res, 'login', { title: 'Admin login' });
    }

    // A new session id after login prevents session fixation
    req.session.regenerate(err => {
      if (err) return next(err);
      req.session.isAdmin = true;
      req.flash('success', 'Logged in');
      res.redirect('/admin/products');
    });
  } catch (err) {
    next(err);
  }
});

// Everything below this line needs a logged in admin
router.use(requireAdmin);

router.get('/', (req, res) => res.redirect('/admin/products'));

router.post('/logout', (req, res, next) => {
  // regenerate() destroys the old session on the server, then gives an empty one for the message
  req.session.regenerate(err => {
    if (err) return next(err);
    req.flash('success', 'Logged out');
    res.redirect('/admin/login');
  });
});

router.get('/products', async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1, id: -1 });
    show(req, res, 'products', { title: 'Manage products', products });
  } catch (err) {
    next(err);
  }
});

// Turns the submitted fields into product data and collects every error message
async function readForm(body) {
  const values = {};
  for (const field of ['name', 'price', 'category', 'image', 'description', 'stock']) {
    values[field] = text(body[field]);
  }

  const data = { ...values };
  // An empty box must count as missing, not as 0
  if (data.price === '') delete data.price;
  if (data.stock === '') delete data.stock;

  const invalid = new Product(data).validateSync();
  const errors = invalid ? Object.values(invalid.errors).map(e => e.message) : [];
  if (values.stock === '') errors.push('Stock is required');
  if (values.image === '') errors.push('Image path is required');

  return { values, data, errors };
}

function showForm(req, res, product, values, errors = []) {
  if (errors.length) res.status(422);
  show(req, res, 'form', {
    title: product ? 'Edit product' : 'New product',
    action: product ? '/admin/products/' + product._id : '/admin/products',
    categories: Product.schema.path('category').enumValues,
    values,
    errors
  });
}

router.get('/products/new', (req, res) => {
  showForm(req, res, null, { name: '', price: '', category: '', image: '', description: '', stock: 10 });
});

router.post('/products', async (req, res, next) => {
  try {
    const { values, data, errors } = await readForm(req.body);
    if (errors.length) return showForm(req, res, null, values, errors);

    const last = await Product.findOne({ id: { $ne: null } }).sort({ id: -1 });
    const id = await Counter.nextProductId(last ? last.id : 0);
    await Product.create({ ...data, id, detailImage: data.image });

    req.flash('success', 'Product created');
    res.redirect('/admin/products');
  } catch (err) {
    next(err);
  }
});

// A badly formed id gets the 404 page before it reaches the database
router.param('id', (req, res, next, id) => {
  if (!/^[a-f\d]{24}$/i.test(id)) return notFound(res, 'Product not found');
  next();
});

router.get('/products/:id/edit', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return notFound(res, 'Product not found');
    showForm(req, res, product, product);
  } catch (err) {
    next(err);
  }
});

router.post('/products/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return notFound(res, 'Product not found');

    const { values, data, errors } = await readForm(req.body);
    if (errors.length) return showForm(req, res, product, values, errors);

    // Keep the separate detail photo unless the image was changed
    if (data.image !== product.image) data.detailImage = data.image;

    const updated = await Product.findByIdAndUpdate(product._id, data, { runValidators: true, new: true });
    if (!updated) return notFound(res, 'Product not found');

    req.flash('success', 'Product updated');
    res.redirect('/admin/products');
  } catch (err) {
    next(err);
  }
});

router.post('/products/:id/delete', async (req, res, next) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return notFound(res, 'Product not found');
    req.flash('success', 'Product deleted');
    res.redirect('/admin/products');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
