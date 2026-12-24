const mongoose = require('mongoose');

const CATEGORIES = ['Mens Shirts', 'Mens T-Shirts', 'Mens Sweatshirts', 'Mens Tops'];

const productSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: [100, 'Name is too long'] },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    cast: 'Price must be a number',
    min: [0, 'Price cannot be below 0'],
    validate: { validator: Number.isFinite, message: 'Price must be a number' }
  },
  category: { type: String, required: [true, 'Category is required'], enum: { values: CATEGORIES, message: 'Choose a category from the list' } },
  image: String,
  description: String,
  stock: {
    type: Number,
    default: 10,
    cast: 'Stock must be a whole number',
    min: [0, 'Stock cannot be below 0'],
    validate: { validator: Number.isInteger, message: 'Stock must be a whole number' }
  },
  // Extra fields from Assignment 4: the cart and orders use the numeric id
  id: { type: Number, unique: true, sparse: true },
  detailImage: String
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
