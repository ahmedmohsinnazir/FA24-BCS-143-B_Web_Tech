const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');
const requireLogin = require('../middleware/auth');

const router = express.Router();

router.post('/', requireLogin, async (req, res) => {
  const { name, email, phone, address, items } = req.body;

  // Same rules as the browser form, checked again on the server
  const valid = (value, pattern) => typeof value === 'string' && pattern.test(value.trim());
  if (!valid(name, /^[A-Za-z][A-Za-z .'-]{1,49}$/) ||
      !valid(email, /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/) ||
      !valid(typeof phone === 'string' ? phone.replace(/[\s-]/g, '') : phone, /^\+?[0-9]{10,14}$/) ||
      !valid(address, /^[\s\S]{10,100}$/)) {
    return res.status(400).json({ error: 'Invalid name, email, phone or address' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  for (const item of items) {
    if (!item || !Number.isInteger(item.id) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10 ||
        !['', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'].includes(item.size || '')) {
      return res.status(400).json({ error: 'Invalid cart item' });
    }
  }

  try {
    const ids = items.map((item) => item.id);
    const found = await Product.find({ id: { $in: ids } });

    const prices = {};
    found.forEach((p) => {
      prices[p.id] = p.price;
    });

    if (items.some((item) => prices[item.id] === undefined)) {
      return res.status(400).json({ error: 'A product in the cart does not exist' });
    }

    // Prices come from the database, never from the browser
    const rawTotal = items.reduce((sum, item) => sum + prices[item.id] * item.quantity, 0);
    const total = Math.round(rawTotal * 100) / 100;

    // Items are stored inside the order, so one write saves everything
    const order = await Order.create({
      user: req.user.id,
      name,
      email,
      phone,
      address,
      items: items.map((item) => ({
        productId: item.id,
        size: item.size || '',
        quantity: item.quantity,
        price: prices[item.id]
      })),
      total
    });

    res.status(201).json({ orderId: order._id, total });
  } catch (err) {
    res.status(500).json({ error: 'Could not place order' });
  }
});

module.exports = router;
