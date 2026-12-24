// Product text comes from the database, so escape it before using innerHTML
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
}

const itemsBox = document.getElementById("cart-items");
const emptyMessage = document.getElementById("cart-empty");
const summaryBox = document.getElementById("cart-summary");
const checkoutForm = document.getElementById("checkout-form");

function renderCart() {
  const isEmpty = cart.length === 0;

  emptyMessage.hidden = !isEmpty;
  summaryBox.hidden = isEmpty;
  checkoutForm.hidden = isEmpty;

  itemsBox.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img class="cart-img" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}">
      <div class="cart-info">
        <p class="cart-name">${escapeHtml(item.name)}</p>
        <p class="cart-meta">${item.size ? "Size: " + item.size + " · " : ""}${formatPrice(item.price)} each</p>
        <div class="qty-controls">
          <button type="button" data-action="minus" data-id="${item.id}" data-size="${item.size}" aria-label="Decrease quantity">&minus;</button>
          <span>${item.qty}</span>
          <button type="button" data-action="plus" data-id="${item.id}" data-size="${item.size}" aria-label="Increase quantity">+</button>
        </div>
        <button type="button" class="remove-btn" data-action="remove" data-id="${item.id}" data-size="${item.size}">Remove</button>
      </div>
      <p class="cart-line-total">${formatPrice(item.price * item.qty)}</p>
    </div>
  `).join("");

  document.getElementById("summary-count").textContent = getCartCount();
  document.getElementById("cart-total").textContent = formatPrice(getCartTotal());
}

itemsBox.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;

  const id = Number(button.dataset.id);
  const size = button.dataset.size;

  if (button.dataset.action === "plus") changeQty(id, size, 1);
  if (button.dataset.action === "minus") changeQty(id, size, -1);
  if (button.dataset.action === "remove") removeItem(id, size);

  renderCart();
});

renderCart();

// Refresh saved names and prices from the database
fetch("/api/products")
  .then(response => response.ok ? response.json() : Promise.reject())
  .then(products => {
    cart = cart.flatMap(item => {
      const product = products.find(p => p.id === item.id);
      return product ? [{ ...item, name: product.name, price: product.price }] : [];
    });
    saveCart();
    updateCartCount();
    renderCart();
  })
  .catch(() => {});
