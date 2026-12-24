// The server renders the products; this file only adds the slider, size and cart behaviour

function productFrom(button) {
  const { id, name, price, image } = button.dataset;
  return { id: Number(id), name: name, price: Number(price), image: image };
}

// "+" buttons on product cards
document.querySelectorAll(".add-eqt").forEach(button => {
  button.addEventListener("click", () => chooseSize(button, productFrom(button)));
});

const grid = document.getElementById("product-grid");
if (grid) {
  const prev = document.getElementById("slide-prev");
  const next = document.getElementById("slide-next");

  function updateArrows() {
    prev.disabled = grid.scrollLeft <= 5;
    next.disabled = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 5;
  }

  prev.addEventListener("click", () => grid.scrollBy({ left: -grid.clientWidth, behavior: "smooth" }));
  next.addEventListener("click", () => grid.scrollBy({ left: grid.clientWidth, behavior: "smooth" }));
  grid.addEventListener("scroll", updateArrows);
  window.addEventListener("resize", updateArrows);
  updateArrows();
}

const addButton = document.getElementById("select-size");
if (addButton) {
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

  addButton.addEventListener("click", () => {
    if (selectedSize === "") {
      sizeError.textContent = "Please select a size first.";
      return;
    }
    const qty = Number(document.getElementById("quantity").value);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      sizeError.textContent = "Quantity must be from 1 to " + MAX_QTY + ".";
      return;
    }
    addToCart(productFrom(addButton), selectedSize, qty);
  });
}
