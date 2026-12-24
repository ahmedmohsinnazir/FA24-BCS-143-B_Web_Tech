const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  // Numeric id, so the frontend links (product.html?id=1) keep working
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: String,
  image: String,
  detailImage: String,
  description: String
});

module.exports = mongoose.model('Product', productSchema);
