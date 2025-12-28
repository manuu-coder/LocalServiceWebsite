const API_URL = "http://localhost:5000/api";

/* Load providers */
function loadProviders() {
  const category = document.getElementById("category").value;
  const city = document.getElementById("city").value;

  fetch(`${API_URL}/providers?category=${category}&city=${city}`)
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById("providers");
      container.innerHTML = "";

      if (data.length === 0) {
        container.innerHTML = "<p>No providers found.</p>";
        return;
      }

      data.forEach(p => {
        container.innerHTML += `
          <div class="card">
            <h3>${p.name}</h3>
            <p><strong>Service:</strong> ${p.category}</p>
            <p><strong>City:</strong> ${p.city}</p>
            <p>${p.description}</p>
            <p><strong>Phone:</strong> ${p.phone}</p>
            <p><strong>Provider ID:</strong> ${p.id}</p>
          </div>
        `;
      });
    });
}

/* Book service */
function bookService() {
  const providerId = document.getElementById("providerId").value;
  const customerName = document.getElementById("customerName").value;
  const message = document.getElementById("message").value;

  if (!providerId || !customerName || !message) {
    alert("Please fill all fields");
    return;
  }

  fetch(`${API_URL}/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      provider_id: providerId,
      customer_name: customerName,
      message: message
    })
  })
  .then(() => {
    alert("Booking sent successfully!");
    document.getElementById("providerId").value = "";
    document.getElementById("customerName").value = "";
    document.getElementById("message").value = "";
  });
}

/* Initial load */
loadProviders();
container.innerHTML += `
  <div class="card">
    <h3>${p.name}</h3>
    <p>${p.category} • ${p.city}</p>
    <p>⭐ ${p.rating || "New"}</p>
    <button onclick="viewProvider(${p.id})">View Profile</button>
  </div>
`;
function viewProvider(id) {
  window.location.href = `provider.html?id=${id}`;
}
