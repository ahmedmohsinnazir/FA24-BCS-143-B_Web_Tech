const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const input = document.getElementById("email");
const msg = document.getElementById("msg");

input.addEventListener("input", () => {
  const value = input.value.trim();
  input.className = "";
  msg.className = "";

  if (value === "") { msg.textContent = ""; return; }

  if (emailRegex.test(value)) {
    input.classList.add("valid");
    msg.classList.add("valid");
    msg.textContent = "Valid email";
  } else {
    input.classList.add("invalid");
    msg.classList.add("invalid");
    msg.textContent = "Invalid email format (e.g. name@example.com)";
  }
});
