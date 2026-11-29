const qtyEl = document.getElementById("qty");
const minus = document.getElementById("minus");
const plus = document.getElementById("plus");
let qty = 1;

function render() {
  qtyEl.textContent = qty;
  minus.disabled = qty <= 1;
}

plus.addEventListener("click", () => { qty++; render(); });
minus.addEventListener("click", () => { if (qty > 1) { qty--; render(); } });
