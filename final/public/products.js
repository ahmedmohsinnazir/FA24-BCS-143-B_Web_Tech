let products = [];

async function loadProducts() {
  const response = await fetch("/api/products");
  if (!response.ok) {
    throw new Error("Could not load products (status " + response.status + ")");
  }
  products = await response.json();
}

// Pages now live at /products/:id, so image paths must start with /
const src = path => (path.startsWith("/") ? path : "/" + path);

const loadError = "Sorry, the products could not be loaded. " +
  "Make sure the server is running (npm start) and open http://localhost:3000";

function renderGrid() {
  const grid = document.getElementById("product-grid");

  grid.innerHTML = products.map(p => `
    <div class="col-5 col-md-3">
      <div class="EQT-card">
        <img src="${src(p.image)}" class="eqt-img" alt="${p.name}">
        <button class="add-eqt" data-id="${p.id}" aria-label="Add ${p.name} to cart">+</button>
        <p class="eqt-title">
          <a href="/products/${p.id}" class="eqt-link">${p.name}</a>
        </p>
        <p class="eqt-price">${formatPrice(p.price)}</p>
      </div>
    </div>
  `).join("");

  grid.addEventListener("click", event => {
    const button = event.target.closest(".add-eqt");
    if (button) {
      const product = products.find(p => p.id === Number(button.dataset.id));
      chooseSize(button, product);
    }
  });

  setupSlider();
}

function setupSlider() {
  const prev = document.getElementById("slide-prev");
  const next = document.getElementById("slide-next");

  function updateArrows() {
    prev.disabled = grid.scrollLeft <= 5;
    next.disabled = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 5;
  }

  prev.addEventListener("click", () => {
    grid.scrollBy({ left: -grid.clientWidth, behavior: "smooth" });
  });
  next.addEventListener("click", () => {
    grid.scrollBy({ left: grid.clientWidth, behavior: "smooth" });
  });

  grid.addEventListener("scroll", updateArrows);
  window.addEventListener("resize", updateArrows);
  updateArrows();
}

function renderProductPage() {
  const id = Number(window.location.pathname.split("/").pop());
  const product = products.find(p => p.id === id);

  if (!product) {
    document.getElementById("pd-title").textContent = "Product not found";
    return;
  }

  document.title = product.name;
  document.getElementById("header-bb-nav").textContent =
    "HOME / CLOTHING / " + product.category.toUpperCase();
  document.getElementById("pd-title").textContent = product.name;
  document.getElementById("pd-price").textContent = formatPrice(product.price);
  document.getElementById("pd-description").textContent = product.description;

  const image = document.getElementById("pd-img1");
  image.src = src(product.detailImage);
  image.alt = product.name;

  let selectedSize = "";
  const sizeButtons = document.querySelectorAll(".size-button");
  const sizeError = document.getElementById("size-error");

  sizeButtons.forEach(button => {
    button.addEventListener("click", () => {
      selectedSize = button.textContent.trim();
      sizeButtons.forEach(b => b.classList.remove("selected"));
      button.classList.add("selected");
      sizeError.textContent = "";
    });
  });

  document.getElementById("select-size").addEventListener("click", () => {
    if (selectedSize === "") {
      sizeError.textContent = "Please select a size first.";
      return;
    }
    const qty = Number(document.getElementById("quantity").value);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      sizeError.textContent = "Quantity must be from 1 to " + MAX_QTY + ".";
      return;
    }
    addToCart(product, selectedSize, qty);
  });

  const others = products.filter(p => p.id !== product.id).slice(0, 4);
  const row = document.getElementById("supporters-also-viewed");

  row.innerHTML = others.map(p => `
    <div class="product-product-card">
      <img src="${src(p.image)}" class="product-product-img" alt="${p.name}">
      <button class="add-eqt" data-id="${p.id}" aria-label="Add ${p.name} to cart">+</button>
      <p class="product-title">
        <a href="/products/${p.id}" class="eqt-link">${p.name}</a>
      </p>
      <p class="product-price">${formatPrice(p.price)}</p>
    </div>
  `).join("");

  row.addEventListener("click", event => {
    const button = event.target.closest(".add-eqt");
    if (button) {
      const other = products.find(p => p.id === Number(button.dataset.id));
      chooseSize(button, other);
    }
  });
}

const grid = document.getElementById("product-grid");
const productTitle = document.getElementById("pd-title");

if (grid || productTitle) {
  loadProducts()
    .then(() => {
      if (grid) renderGrid();
      if (productTitle) renderProductPage();
    })
    .catch(error => {
      console.warn(error.message);
      if (grid) grid.innerHTML = "<p>" + loadError + "</p>";
      if (productTitle) productTitle.textContent = loadError;
    });
}