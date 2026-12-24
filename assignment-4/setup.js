const fs = require('fs');
const mongoose = require('mongoose');
const connectDB = require('./db');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

async function setup() {
  await connectDB();

  // Build the unique indexes before adding any data
  await Promise.all([User.init(), Product.init(), Order.init()]);

  if (await Product.countDocuments() > 0) {
    console.log('Products already exist, nothing to add');
  } else {
    const products = JSON.parse(fs.readFileSync('products.json', 'utf8'));
    await Product.insertMany(products);
    console.log(products.length + ' products added');
  }

  await mongoose.disconnect();
}

setup().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
