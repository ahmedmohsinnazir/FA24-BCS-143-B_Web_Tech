require('dotenv').config();
const express = require('express');
const path = require('path');
const connectDB = require('./db');
const pages = require('./routes/pages');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Pages
app.use('/', pages);

// JSON API from Assignment 4 (used by the cart, login and checkout)
app.use('/api/products', require('./routes/products'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Catch-all 404
app.use((req, res) => {
  pages.notFound(res, 'Page not found');
});

// Error handler: keep it last. Express knows it by its four parameters.
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);

  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (req.originalUrl.startsWith('/api')) {
    return res.status(status).json({ error: status === 400 ? 'Invalid request' : 'Server error' });
  }
  if (status !== 500) {
    res.status(status);
    return res.render('404', { title: 'Page not found', page: 'error', breadcrumb: 'HOME / NOT FOUND', heading: 'Page not found' });
  }
  res.status(500).render('500', { title: 'Server error', page: 'error', breadcrumb: 'HOME / ERROR' });
});

const port = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(port, () => {
    console.log('Server running on http://localhost:' + port);
  });
});
