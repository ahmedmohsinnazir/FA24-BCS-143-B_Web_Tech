const express = require('express');
const Product = require('../models/Product');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const products = await Product.find().sort({ id: 1 });
    res.render('index', { title: 'Arsenal Direct', page: 'home', products });
  } catch (err) {
    next(err);
  }
});

router.get('/products/:id', async (req, res, next) => {
  const { id } = req.params;

  // findById throws on a badly formed id, so check the format first
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return notFound(res, 'Product not found');
  }

  try {
    const product = await Product.findById(id);
    if (!product) {
      return notFound(res, 'Product not found');
    }
    const others = await Product.find({ _id: { $ne: product._id } }).sort({ id: 1 }).limit(4);
    res.render('product', {
      title: product.name,
      page: 'product',
      breadcrumb: 'HOME / CLOTHING / ' + product.category.toUpperCase(),
      product,
      others
    });
  } catch (err) {
    next(err);
  }
});

function notFound(res, heading) {
  res.status(404).render('404', { title: heading, page: 'error', breadcrumb: 'HOME / NOT FOUND', heading });
}

module.exports = router;
module.exports.notFound = notFound;
