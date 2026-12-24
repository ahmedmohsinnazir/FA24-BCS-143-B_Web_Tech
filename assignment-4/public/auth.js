const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const message = document.getElementById("message");

async function sendToServer(url, body) {
  try {
    const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
    const data = await response.json();
    return { ok: response.ok, data: data };
  } catch (error) {
    return { ok: false, data: { error: "Could not reach the server." } };
  }
}

if (registerForm) {
  registerForm.addEventListener("submit", async event => {
    event.preventDefault();

    const result = await sendToServer("/api/auth/register", {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      password: document.getElementById("password").value
    });

    if (result.ok) {
      window.location.href = "login.html";
    } else {
      message.textContent = result.data.error;
    }
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    const result = await sendToServer("/api/auth/login", {
      email: document.getElementById("email").value.trim(),
      password: document.getElementById("password").value
    });

    if (result.ok) {
      localStorage.setItem("token", result.data.token);
      localStorage.setItem("userName", result.data.user.name);
      window.location.href = "cart.html";
    } else {
      message.textContent = result.data.error;
    }
  });
}
