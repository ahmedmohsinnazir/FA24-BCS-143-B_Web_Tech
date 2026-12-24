const express = require('express');
const bcrypt = require('bcryptjs');
const requireAdmin = require('../middleware/requireAdmin');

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

router.get('/products', (req, res) => {
  show(req, res, 'products', { title: 'Manage products' });
});

module.exports = router;
