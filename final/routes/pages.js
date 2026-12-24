const express = require('express');
const Product = require('../models/Product');

const { SORTS, readSearch, buildFilter, pickPage } = require('../lib/shop');

const router = express.Router();

const PAGE_SIZE = 7; // S = (43 mod 4) + 4
const LOW_STOCK = 3; // L = (43 mod 6) + 2

router.get('/', async (req, res, next) => {
  try {
    const search = readSearch(req.query);
    const filter = buildFilter(search);

    const [total, matches, categories] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments(filter),
      Product.distinct('category')
    ]);

    const totalPages = Math.max(1, Math.ceil(matches / PAGE_SIZE));
    const page = pickPage(req.query.page, totalPages);

    // MongoDB does the filtering, sorting and paging
    const products = await Product.find(filter)
      .sort(SORTS[search.sort])
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE);

    // Page links keep the current search, category and sort
    const pageUrl = number => '/?' + new URLSearchParams({ ...search, page: number }) + '#shop';

    res.render('index', {
      title: 'Arsenal Direct', page: 'home', products, total, matches, categories,
      search, currentPage: page, totalPages, pageUrl, lowStock: LOW_STOCK
    });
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
      others,
      lowStock: LOW_STOCK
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
