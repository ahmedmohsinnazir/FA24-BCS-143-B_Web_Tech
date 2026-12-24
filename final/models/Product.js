const mongoose = require('mongoose');

const CATEGORIES = ['Mens Shirts', 'Mens T-Shirts', 'Mens Sweatshirts', 'Mens Tops'];

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  category: { type: String, required: true, enum: CATEGORIES },
  image: String,
  description: String,
  stock: { type: Number, min: 0, default: 10 },
  // Extra fields from Assignment 4: the cart and orders use the numeric id
  id: { type: Number, unique: true, sparse: true },
  detailImage: String
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
