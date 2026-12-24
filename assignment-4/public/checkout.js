const namePattern = /^[A-Za-z][A-Za-z .'-]{1,49}$/;

const emailPattern = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

const phonePattern = /^\+?[0-9]{10,14}$/;

const addressPattern = /^.{10,100}$/;

const form = document.getElementById("checkout-form");

function showError(field, message) {
  document.getElementById(field + "-error").textContent = message;
  document.getElementById(field).classList.add("input-error");
}

function clearError(field) {
  document.getElementById(field + "-error").textContent = "";
  document.getElementById(field).classList.remove("input-error");
}

function validateForm() {
  let valid = true;

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.replace(/[\s-]/g, "");
  const address = document.getElementById("address").value.trim();

  ["name", "email", "phone", "address"].forEach(clearError);

  if (!namePattern.test(name)) {
    showError("name", "Enter your full name (letters only, at least 2 characters).");
    valid = false;
  }
  if (!emailPattern.test(email)) {
    showError("email", "Enter a valid email, like name@example.com.");
    valid = false;
  }
  if (!phonePattern.test(phone)) {
    showError("phone", "Enter a valid phone number, like 03001234567 or +923001234567.");
    valid = false;
  }
  if (!addressPattern.test(address)) {
    showError("address", "Enter your full address (at least 10 characters).");
    valid = false;
  }

  return valid;
}

form.addEventListener("submit", async event => {
  event.preventDefault();

  if (cart.length === 0 || !validateForm()) {
    return;
  }

  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "login.html";
    return;
  }

  const name = document.getElementById("name").value.trim();
  const success = document.getElementById("order-success");

  const button = document.getElementById("place-order");
  if (button.disabled) return;
  button.disabled = true;

  let response, data;
  try {
    response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },
      body: JSON.stringify({
        name: name,
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        address: document.getElementById("address").value.trim(),
        items: cart.map(item => ({ id: item.id, size: item.size, quantity: item.qty }))
      })
    });
    data = await response.json();
  } catch (error) {
    success.textContent = "Could not reach the server. Please try again.";
    success.hidden = false;
    return;
  } finally {
    button.disabled = false;
  }

  if (response.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "login.html";
    return;
  }

  if (!response.ok) {
    success.textContent = data.error;
    success.hidden = false;
    return;
  }

  clearCart();
  form.reset();
  renderCart();

  success.textContent = "Thank you, " + name + "! Order #" + data.orderId + " of " + formatPrice(data.total) + " has been placed.";
  success.hidden = false;
});

["name", "email", "phone", "address"].forEach(field => {
  document.getElementById(field).addEventListener("input", () => clearError(field));
});