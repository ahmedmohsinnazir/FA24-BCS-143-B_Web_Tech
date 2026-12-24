// Each account gets its own saved cart; logged-out visitors use the guest cart
function getUserId() {
  try {
    const payload = localStorage.getItem("token").split(".")[1];
    return JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))).id;
  } catch (error) {
    return null;
  }
}

const GUEST_KEY = "arsenalCart:guest";
const userId = getUserId();
const CART_KEY = userId ? "arsenalCart:" + userId : GUEST_KEY;

// Remove the old cart that all accounts shared
localStorage.removeItem("arsenalCart");

let cart = loadCart(CART_KEY);

// Items added before logging in move into the account's cart
function mergeGuestCart() {
  if (!userId) return;

  loadCart(GUEST_KEY).forEach(guestItem => {
    const existing = cart.find(item => item.id === guestItem.id && item.size === guestItem.size);
    if (existing) {
      existing.qty = Math.min(MAX_QTY, existing.qty + guestItem.qty);
    } else {
      cart.push(guestItem);
    }
  });

  saveCart();
  localStorage.removeItem(GUEST_KEY);
}

function loadCart(key) {
  try {
    const saved = localStorage.getItem(key);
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

const SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];
const MAX_QTY = 10;

mergeGuestCart();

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

function addToCart(product, size, qty = 1) {
  size = size || "";

  const existing = cart.find(item => item.id === product.id && item.size === size);

  if (existing) {
    existing.qty = Math.min(MAX_QTY, existing.qty + qty);
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: size,
      qty: Math.min(MAX_QTY, qty)
    });
  }

  saveCart();
  updateCartCount();
  showToast(product.name + " added to cart");
}

function changeQty(id, size, change) {
  cart = cart.map(item => {
    if (item.id === id && item.size === size) {
      return { ...item, qty: Math.min(MAX_QTY, Math.max(1, item.qty + change)) };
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
const userLink = document.getElementById("user-link");
if (userLink && localStorage.getItem("token")) {
  userLink.title = "Log out";
  userLink.addEventListener("click", event => {
    event.preventDefault();
    if (!window.confirm("Log out?")) return;
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    window.location.href = "index.html";
  });
}

// Reload if the account changed in another tab, or when returning with Back
window.addEventListener("storage", event => {
  if (event.key === "token") window.location.reload();
});
window.addEventListener("pageshow", event => {
  if (event.persisted) window.location.reload();
});

// Lets a product card ask for a size before adding
function chooseSize(button, product) {
  document.querySelectorAll(".size-picker").forEach(box => box.remove());
  const picker = document.createElement("div");
  picker.className = "size-picker";
  SIZES.forEach(size => {
    const option = document.createElement("button");
    option.type = "button";
    option.textContent = size;
    option.addEventListener("click", () => {
      addToCart(product, size);
      picker.remove();
    });
    picker.appendChild(option);
  });
  button.parentElement.appendChild(picker);
}

// Menu for phones and tablets, built from the nav links
const links = document.querySelectorAll(".nav-link");
if (links.length) {
  const header = links[0].closest("nav").parentElement;
  let hamburger = document.getElementById("hamburger");
  if (!hamburger) {
    hamburger = document.createElement("button");
    hamburger.id = "hamburger";
    hamburger.setAttribute("aria-label", "Open menu");
    hamburger.innerHTML = '<svg viewBox="0 0 24 24" stroke="white" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
    header.prepend(hamburger);
  }
  const menu = document.createElement("div");
  menu.id = "mobile-menu";
  links.forEach(link => {
    const item = document.createElement("a");
    item.href = link.getAttribute("href");
    item.textContent = link.innerHTML.replace(/<br\s*\/?>/g, " ").trim();
    menu.appendChild(item);
  });
  header.after(menu);
  hamburger.addEventListener("click", () => menu.classList.toggle("open"));
}

updateCartCount();
