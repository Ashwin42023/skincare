const express = require("express");
const router = express.Router();
const db = require("../db");
const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized." });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Invalid token." });
  }
}

// Auto-create profiles table
db.query(`
  CREATE TABLE IF NOT EXISTS profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE NOT NULL,
    name VARCHAR(100),
    email VARCHAR(150),
    contact VARCHAR(20),
    dob DATE,
    age INT,
    gender VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )
`).catch(err => console.error("Profiles table error:", err));

// GET /api/profile/all — all users with profiles (for dashboard)
router.get("/all", authMiddleware, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT u.id, u.name, u.email, u.created_at,
        p.contact, p.dob, p.age, p.gender
      FROM users u
      LEFT JOIN profiles p ON u.id = p.user_id
      ORDER BY u.created_at DESC
    `);
    res.json({ users: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error." });
  }
});

// GET /api/profile/me — current user's profile
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM profiles WHERE user_id = ?",
      [req.user.id]
    );
    res.json({ profile: rows[0] || null });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
});

// POST /api/profile/save — create or update profile
router.post("/save", authMiddleware, async (req, res) => {
  const { name, email, contact, dob, age, gender } = req.body;
  try {
    await db.query(`
      INSERT INTO profiles (user_id, name, email, contact, dob, age, gender)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        name=VALUES(name), email=VALUES(email), contact=VALUES(contact),
        dob=VALUES(dob), age=VALUES(age), gender=VALUES(gender)
    `, [req.user.id, name, email, contact, dob, age, gender]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error." });
  }
});

module.exports = router;
