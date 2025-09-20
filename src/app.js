const express = require("express");
const cors = require("cors");
const connectDB = require("../db_config/index.js");
const { API_ROUTES, INFO_MESSAGES } = require("../constants");

// Import routes
const indexRoutes = require("./routes/index.route.js");
const authRoutes = require("./routes/auth.route.js");

// Create app
const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Connect to database (only in non-serverless environment)
if (process.env.NODE_ENV !== "production" || process.env.VERCEL !== "1") {
  connectDB();
}

// Routes
app.use(API_ROUTES.BASE, indexRoutes);
app.use(API_ROUTES.AUTH.BASE, authRoutes);

// ⛔ REMOVE app.listen
// ✅ Instead export app (for serverless)

if (process.env.NODE_MODE == "dev") {
  const PORT = process.env.PORT || 3000;

  app.listen(PORT, () => {
    console.log(`🚀 ${INFO_MESSAGES.SERVER_STARTED} ${PORT}`);
    console.log(
      `📊 ${INFO_MESSAGES.HEALTH_CHECK}: http://localhost:${PORT}${API_ROUTES.HEALTH}`
    );
  });
}
module.exports = app;
