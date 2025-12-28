const API_URL = "http://localhost:5000/api";
const params = new URLSearchParams(window.location.search);
const providerId = params.get("id");

fetch(`${API_URL}/providers?id=${providerId}`)
  .then(res => res.json())
  .then(p => {
    document.getElementById("providerName").innerText = p.name;
    document.getElementById("category").innerText = p.category;
    document.getElementById("city").innerText = p.city;
    document.getElementById("phone").innerText = p.phone;
    document.getElementById("description").innerText = p.description;
  });

function submitReview() {
  alert("Reviews will be connected in Backend Step 3");
}
app.post("/api/provider/profile", auth, (req, res) => {
  if (req.user.role !== "provider")
    return res.status(403).json({ message: "Forbidden" });

  const { category_id, city, phone, description } = req.body;

  db.run(
    `INSERT OR REPLACE INTO providers
     (user_id, category_id, city, phone, description)
     VALUES (?, ?, ?, ?, ?)`,
    [req.user.id, category_id, city, phone, description],
    err => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Profile saved" });
    }
  );
});
app.get("/api/provider/bookings", auth, (req, res) => {
  db.all(
    `SELECT * FROM bookings WHERE provider_id IN
     (SELECT id FROM providers WHERE user_id = ?)`,
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json(err);
      res.json(rows);
    }
  );
});
