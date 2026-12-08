
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const applicationRoutes = require("./routes/applicationRoutes");
const taskRoutes = require("./routes/taskRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const targetCompanyRoutes = require("./routes/targetCompanyRoutes");
const authRoutes = require("./routes/authRoutes");
const authMiddleware = require("./middleware/authMiddleware");


const db = require("./config/db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use("/api/applications", authMiddleware, applicationRoutes);
app.use("/api/tasks", authMiddleware, taskRoutes);
app.use("/api/dashboard", authMiddleware, dashboardRoutes);
app.use("/api/targets", authMiddleware, targetCompanyRoutes);
app.use("/api/auth", authRoutes);

// Test backend
app.get("/", (req, res) => {
  res.send("PrepTrack backend is running!");
});

// Test MySQL connection
app.get("/test-db", async (req, res) => {
  try {
    const [rows] = await db.query("SHOW TABLES");
    res.json({
      message: "MySQL connected successfully!",
      tables: rows,
    });
  } catch (error) {
    console.error("Database error:", error.message);
    res.status(500).json({
      message: "Database connection failed",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
