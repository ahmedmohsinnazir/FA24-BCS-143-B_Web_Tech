const express = require('express');

const router = express.Router();

router.get('/', (req, res) => {
  res.render('index', { title: 'Arsenal Direct', page: 'home' });
});

router.get('/products/:id', (req, res) => {
  res.render('product', { title: 'Product', page: 'product', breadcrumb: 'HOME / CLOTHING' });
});

module.exports = router;
