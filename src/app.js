const express = require("express");
const cors = require("cors");
const connectDB = require("../db_config/index.js");

// Import routes
const indexRoutes = require("./routes/index.route.js");
const authRoutes = require("./routes/auth.route.js");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Connect to database
connectDB();

// Use routes
app.use("/", indexRoutes);
app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});
