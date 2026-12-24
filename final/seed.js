require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./db');
const Product = require('./models/Product');

// P = (43 mod 5) + 8 = 11 products
const products = [
  { id: 1, name: "Arsenal adidas 26/27 EQT Shirt", price: 70, category: "Mens Shirts", stock: 12,
    image: "/images/eqtshirt.webp", detailImage: "/images/product1.webp",
    description: "Inspired by the club's archive, this EQT shirt pairs a navy body with red sleeves and bold white shoulder panels." },
  { id: 2, name: "Arsenal adidas 26/27 EQT T-Shirt", price: 45, category: "Mens T-Shirts", stock: 20,
    image: "/images/eqttshirt.webp", detailImage: "/images/eqttshirt.webp",
    description: "A relaxed cotton t-shirt with navy shoulder detailing and the Arsenal crest on the chest." },
  { id: 3, name: "Arsenal adidas 26/27 EQT Sweatshirt", price: 80, category: "Mens Sweatshirts", stock: 8,
    image: "/images/eqtsweat.webp", detailImage: "/images/eqtsweat.webp",
    description: "A soft crew-neck sweatshirt in navy with contrast red sleeves. Easy to wear from the stands to the street." },
  { id: 4, name: "Arsenal adidas 26/27 EQT Half Zip Top", price: 85, category: "Mens Tops", stock: 2,
    image: "/images/eqtziptop.webp", detailImage: "/images/eqtziptop.webp",
    description: "A red half zip top with a stand-up collar, a smooth fleece feel and a small embroidered crest." },
  { id: 5, name: "Arsenal adidas 26/27 Spzl Shirt", price: 90, category: "Mens Shirts", stock: 6,
    image: "/images/spzlshirt.webp", detailImage: "/images/spzlshirt.webp",
    description: "The adidas Spezial collaboration shirt in a washed dark colourway with gold trim." },
  { id: 6, name: "Arsenal adidas 26/27 Away Shirt", price: 85, category: "Mens Shirts", stock: 15,
    image: "/images/26away.webp", detailImage: "/images/26away.webp",
    description: "The 26/27 away shirt in deep navy with yellow details, made with moisture-wicking fabric." },
  { id: 7, name: "Arsenal adidas 92/94 Home Shirt", price: 90, category: "Mens Shirts", stock: 0,
    image: "/images/92home.webp", detailImage: "/images/92home.webp",
    description: "A retro reissue of the classic 92/94 home shirt, in red with white sleeves." },
  { id: 8, name: "Arsenal adidas 26/27 Home Shirt", price: 90, category: "Mens Shirts", stock: 25,
    image: "/images/homekit.webp", detailImage: "/images/homekit.webp",
    description: "The 26/27 home shirt in Arsenal red with white sleeves and the club crest." },
  { id: 9, name: "Arsenal adidas 26/27 Training Top", price: 65, category: "Mens Tops", stock: 14,
    image: "/images/trainingwear.webp", detailImage: "/images/trainingwear.webp",
    description: "A lightweight training top with breathable fabric, made for warm-ups and cool evenings." },
  { id: 10, name: "Arsenal adidas 26/27 Third Shirt", price: 85, category: "Mens Shirts", stock: 9,
    image: "/images/thirdkit.webp", detailImage: "/images/thirdkit.webp",
    description: "The 26/27 third shirt in pale yellow with dark trim and the club cannon." },
  { id: 11, name: "Arsenal adidas 26/27 Away Long Sleeve Shirt", price: 95, category: "Mens Shirts", stock: 7,
    image: "/images/awaykit.webp", detailImage: "/images/awaykit.webp",
    description: "The navy away shirt with long sleeves and yellow details, for colder matchdays." }
];

async function seed() {
  await connectDB();
  await Product.init();
  // Clear first, so running the script again never creates duplicates
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(products.length + ' products added');
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seeding failed: ' + err.message);
  await mongoose.disconnect();
  process.exit(1);
});
