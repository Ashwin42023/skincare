const express = require("express");
const cors = require("cors");
require("dotenv").config();
require("./db"); // initialize DB + table

const authRoutes = require("./routes/auth");
const chatRoutes = require("./routes/chat");
const profileRoutes = require("./routes/profile");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/profile", profileRoutes);

app.get("/", (req, res) => res.send("Skincare API running."));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
