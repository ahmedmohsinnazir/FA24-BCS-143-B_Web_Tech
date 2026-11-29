const products = [
  "Wireless Mouse", "Mechanical Keyboard", "USB-C Hub", "Laptop Stand", "Noise-Cancelling Headphones",
  "Webcam HD", "Portable SSD", "Bluetooth Speaker", "Smart Watch", "Phone Charger"
];

const input = document.getElementById("search");
const list = document.getElementById("list");
const empty = document.getElementById("empty");

function render(items) {
  list.innerHTML = "";
  items.forEach(name => {
    const li = document.createElement("li");
    li.textContent = name;
    list.appendChild(li);
  });
  empty.hidden = items.length > 0;
}

input.addEventListener("input", () => {
  const q = input.value.trim().toLowerCase();
  render(products.filter(p => p.toLowerCase().includes(q)));
});

render(products);
