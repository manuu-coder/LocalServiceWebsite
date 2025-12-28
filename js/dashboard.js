const API_URL = "http://localhost:5000/api";

function loadBookings() {
  fetch(`${API_URL}/provider/bookings`, {
    headers: {
      Authorization: "Bearer " + localStorage.getItem("token")
    }
  })
  .then(res => res.json())
  .then(data => {
    const box = document.getElementById("bookings");
    box.innerHTML = "";

    data.forEach(b => {
      box.innerHTML += `
        <div class="card">
          <p><strong>${b.customer_name}</strong></p>
          <p>${b.message}</p>
          <p>Status: ${b.status}</p>
        </div>
      `;
    });
  });
}

loadBookings();
