const CART_KEY = "arsenalCart";
let cart = loadCart();

function loadCart() {
  try {
    const saved = localStorage.getItem(CART_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (error) {
  }
}

function formatPrice(amount) {
  return "£" + amount.toFixed(2);
}

function getCartCount() {
  return cart.reduce((total, item) => total + item.qty, 0);
}

function getCartTotal() {
  return cart.reduce((total, item) => total + item.price * item.qty, 0);
}

function updateCartCount() {
  const badge = document.getElementById("cart-count");
  if (badge) {
    badge.textContent = getCartCount();
  }
}

function addToCart(product, size) {
  size = size || "";

  const existing = cart.find(item => item.id === product.id && item.size === size);

  if (existing) {
    existing.qty = existing.qty + 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: size,
      qty: 1
    });
  }

  saveCart();
  updateCartCount();
  showToast(product.name + " added to cart");
}

function changeQty(id, size, change) {
  cart = cart.map(item => {
    if (item.id === id && item.size === size) {
      return { ...item, qty: Math.max(1, item.qty + change) };
    }
    return item;
  });
  saveCart();
  updateCartCount();
}

function removeItem(id, size) {
  cart = cart.filter(item => !(item.id === id && item.size === size));
  saveCart();
  updateCartCount();
}

function clearCart() {
  cart = [];
  saveCart();
  updateCartCount();
}

function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => toast.classList.remove("show"), 2000);
}

const logo = document.getElementById("arsenal-cannon");
if (logo) {
  logo.style.cursor = "pointer";
  logo.addEventListener("click", () => { window.location.href = "index.html"; });
}

updateCartCount();