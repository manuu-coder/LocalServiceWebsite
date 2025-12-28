const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

/* ================= DATABASE ================= */

const db = new sqlite3.Database("./database.db", err => {
  if (err) console.error(err.message);
  else console.log("Connected to SQLite database");
});

db.serialize(() => {
  // USERS (customers & providers later)
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE,
      role TEXT
    )
  `);

  // SERVICE CATEGORIES
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT
    )
  `);

  // PROVIDERS
  db.run(`
    CREATE TABLE IF NOT EXISTS providers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      category_id INTEGER,
      city TEXT,
      phone TEXT,
      description TEXT,
      rating REAL DEFAULT 0
    )
  `);

  // BOOKINGS
  db.run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      provider_id INTEGER,
      customer_name TEXT,
      message TEXT,
      status TEXT DEFAULT 'pending'
    )
  `);

  // SEED CATEGORIES
  db.run(`
    INSERT OR IGNORE INTO categories (id, name) VALUES
    (1,'Plumber'),
    (2,'Electrician'),
    (3,'Cleaner'),
    (4,'Tutor')
  `);

  db.run(`
  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    provider_id INTEGER,
    rating INTEGER,
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

});

/* ================= ROUTES ================= */

/* Health check */
app.get("/", (req, res) => {
  res.send("Backend is running");
});

/* Get providers (used by frontend) */
app.get("/api/providers", (req, res) => {
  const { city, category } = req.query;

  let sql = `
    SELECT providers.*, categories.name AS category,
    IFNULL(AVG(reviews.rating), 0) AS rating
    FROM providers
    JOIN categories ON categories.id = providers.category_id
    LEFT JOIN reviews ON reviews.provider_id = providers.id
    WHERE 1=1
  `;
  const params = [];

  if (city) {
    sql += " AND city = ?";
    params.push(city);
  }

  if (category) {
    sql += " AND category_id = ?";
    params.push(category);
  }

  sql += " GROUP BY providers.id";

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

/* Add provider (manual for now) */
app.post("/api/providers", (req, res) => {
  const { user_id, category_id, city, phone, description } = req.body;

  db.run(
    `INSERT INTO providers (user_id, category_id, city, phone, description)
     VALUES (?, ?, ?, ?, ?)`,
    [user_id, category_id, city, phone, description],
    err => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Provider added successfully" });
    }
  );
});

/* Create booking (used by frontend) */
app.post("/api/bookings", (req, res) => {
  const { provider_id, customer_name, message } = req.body;

  db.run(
    `INSERT INTO bookings (provider_id, customer_name, message)
     VALUES (?, ?, ?)`,
    [provider_id, customer_name, message],
    err => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Booking created" });
    }
  );
});

/* ================= START SERVER ================= */

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const auth = require("./authMiddleware");

const SECRET = "supersecretkey";
app.post("/api/register", (req, res) => {
  const { name, email, password, role } = req.body;
  const hashed = bcrypt.hashSync(password, 10);

  db.run(
    `INSERT INTO users (name, email, password, role)
     VALUES (?, ?, ?, ?)`,
    [name, email, hashed, role],
    err => {
      if (err) return res.status(400).json({ message: "Email exists" });
      res.json({ message: "User registered" });
    }
  );
});
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  db.get(
    `SELECT * FROM users WHERE email = ?`,
    [email],
    (err, user) => {
      if (!user || !bcrypt.compareSync(password, user.password))
        return res.status(401).json({ message: "Invalid credentials" });

      const token = jwt.sign(
        { id: user.id, role: user.role },
        SECRET,
        { expiresIn: "1d" }
      );

      res.json({ token, role: user.role });
    }
  );
});
app.get("/api/providers/:id", (req, res) => {
  db.get(
    `
    SELECT providers.*, categories.name AS category,
    IFNULL(AVG(reviews.rating), 0) AS rating
    FROM providers
    JOIN categories ON categories.id = providers.category_id
    LEFT JOIN reviews ON reviews.provider_id = providers.id
    WHERE providers.id = ?
    `,
    [req.params.id],
    (err, row) => {
      if (err) return res.status(500).json(err);
      res.json(row);
    }
  );
});
app.post("/api/reviews", auth, (req, res) => {
  const { provider_id, rating, comment } = req.body;

  if (rating < 1 || rating > 5)
    return res.status(400).json({ message: "Invalid rating" });

  db.run(
    `INSERT INTO reviews (provider_id, rating, comment)
     VALUES (?, ?, ?)`,
    [provider_id, rating, comment],
    err => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Review added" });
    }
  );
});
app.get("/api/providers/:id/reviews", (req, res) => {
  db.all(
    `SELECT rating, comment, created_at
     FROM reviews
     WHERE provider_id = ?
     ORDER BY created_at DESC`,
    [req.params.id],
    (err, rows) => {
      if (err) return res.status(500).json(err);
      res.json(rows);
    }
  );
});
app.put("/api/bookings/:id/status", auth, (req, res) => {
  const { status } = req.body;

  const allowed = ["pending", "accepted", "completed", "cancelled"];
  if (!allowed.includes(status))
    return res.status(400).json({ message: "Invalid status" });

  db.run(
    `UPDATE bookings SET status = ? WHERE id = ?`,
    [status, req.params.id],
    err => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Status updated" });
    }
  );
});
