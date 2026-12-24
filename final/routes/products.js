const express = require('express');
const Product = require('../models/Product');

const router = express.Router();

// Hide MongoDB's internal fields from the API response
const hidden = '-_id -__v';

router.get('/', async (req, res) => {
  try {
    const products = await Product.find().select(hidden).sort({ id: 1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid product id' });
  }

  try {
    const product = await Product.findOne({ id }).select(hidden);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
