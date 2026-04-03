const express = require("express");
const router = express.Router();
const db = require("../db");
const jwt = require("jsonwebtoken");

// Middleware to verify JWT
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

// GET /api/chat/history — load chat history (own or specific user by ?userId=)
router.get("/history", authMiddleware, async (req, res) => {
  try {
    const targetId = req.query.userId || req.user.id;
    const [rows] = await db.query(
      "SELECT role, message, created_at FROM chat_history WHERE user_id = ? ORDER BY created_at ASC",
      [targetId]
    );
    // Convert to frontend format
    const history = rows.map((r) => ({
      role: r.role,
      parts: [{ text: r.message }],
    }));
    res.json({ history });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error." });
  }
});

// POST /api/chat/save — save a single message
router.post("/save", authMiddleware, async (req, res) => {
  const { role, message } = req.body;
  if (!role || !message)
    return res.status(400).json({ message: "role and message required." });
  try {
    await db.query(
      "INSERT INTO chat_history (user_id, role, message) VALUES (?, ?, ?)",
      [req.user.id, role, message]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error." });
  }
});

// DELETE /api/chat/clear — clear user's chat history
router.delete("/clear", authMiddleware, async (req, res) => {
  try {
    await db.query("DELETE FROM chat_history WHERE user_id = ?", [req.user.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error." });
  }
});

module.exports = router;
