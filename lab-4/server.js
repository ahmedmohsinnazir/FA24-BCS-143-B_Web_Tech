const express = require("express");
const app = express();

const products = [
  { id: 1, name: "Laptop", price: 1200 },
  { id: 2, name: "Phone", price: 800 },
  { id: 3, name: "Headphones", price: 150 },
  { id: 4, name: "Keyboard", price: 60 },
  { id: 5, name: "Mouse", price: 25 }
];

app.use(express.static("public"));

app.get("/api/products", (req, res) => {
  res.status(200).json(products);
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
