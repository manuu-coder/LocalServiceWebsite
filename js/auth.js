const API_URL = "http://localhost:5000/api";

function register() {
  fetch("http://localhost:5000/api/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      password: document.getElementById("password").value,
      role: document.getElementById("role").value
    })
  })
  .then(res => res.json())
  .then(data => {
    if (data.message === "User registered") {
      alert("Registered successfully");
      window.location.href = "login.html";
    } else {
      alert(data.message);
    }
  })
  .catch(err => {
    console.error(err);
    alert("Registration failed");
  });
}


function login() {
  fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: email.value,
      password: password.value
    })
  })
  .then(res => res.json())
  .then(data => {
    localStorage.setItem("token", data.token);
    window.location.href = "dashboard.html";
  })
  .catch(() => alert("Login failed"));
}
