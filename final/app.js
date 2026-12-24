require('dotenv').config();
const express = require('express');
const path = require('path');
const connectDB = require('./db');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', require('./routes/pages'));

app.use('/api/products', require('./routes/products'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/orders', require('./routes/orders'));

// Unknown API routes and broken JSON get JSON replies, without stack traces
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: status === 400 ? 'Invalid JSON' : 'Server error' });
});

const port = process.env.PORT || 3000;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log('Server running on http://localhost:' + port);
    });
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB: ' + err.message);
    process.exit(1);
  });
