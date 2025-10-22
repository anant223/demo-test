const express = require("express");
const cors = require("cors");
const connectDB = require("../db_config/index.js");
const { API_ROUTES, INFO_MESSAGES } = require("../constants");

// Import routes
const indexRoutes = require("./routes/index.route.js");
const authRoutes = require("./routes/auth.route.js");
const deviceRoutes = require("./routes/device.route.js");
const emailRoutes = require("./routes/email.route.js");
const policiesRoutes = require("./routes/policies.route.js");
const qrRoutes = require("./routes/qr.route.js");
const fuelRoutes = require("./routes/fuel.route.js");
const garageRoutes = require("./routes/garage.route.js");
const trendingCarsRoutes = require("./routes/trendingCars.route.js");
const fetchTrendingRoutes = require("./routes/fetchTrending.route.js");
const vehicleComparisonRoutes = require("./routes/vehicleComparison.route.js");
const tipsTricksRoutes = require("./routes/tipsTricks.route.js");
const getTipsRoutes = require("./routes/getTips.route.js");
const newsRoutes = require("./routes/news.route.js");
const getNewsRoutes = require("./routes/getNews.route.js");
const qrVideosRoutes = require("./routes/qrVideos.route.js");
const uploadRoutes = require("./routes/upload.route.js");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Database connection middleware
app.use(async (req, res, next) => {
  try {
    // Only connect if not already connected
    if (require("mongoose").connection.readyState !== 1) {
      await connectDB();
    }
    next();
  } catch (error) {
    console.error("Database connection error:", error);
    // In serverless, continue without database for graceful degradation
    next();
  }
});

// Use routes
app.use(API_ROUTES.BASE, indexRoutes);
app.use(API_ROUTES.AUTH.BASE, authRoutes);
app.use(API_ROUTES.DEVICE.BASE, deviceRoutes);
app.use("/api/email", emailRoutes);
app.use("/api/admin", policiesRoutes);
app.use("/api", qrRoutes);
app.use("/api", fuelRoutes);
app.use("/api", garageRoutes);
app.use("/api", trendingCarsRoutes);
app.use("/api", fetchTrendingRoutes);
app.use("/api", vehicleComparisonRoutes);
app.use("/api", tipsTricksRoutes);
app.use("/api", getTipsRoutes);
app.use("/api", newsRoutes);
app.use("/api", getNewsRoutes);
app.use("/api", qrVideosRoutes);
app.use("/api", uploadRoutes);

// For Vercel serverless functions
if (process.env.VERCEL === "1") {
  module.exports = app;
} else {
  // For local development
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 ${INFO_MESSAGES.SERVER_STARTED} ${PORT}`);
    console.log(
      `📊 ${INFO_MESSAGES.HEALTH_CHECK}: http://localhost:${PORT}${API_ROUTES.HEALTH}`
    );
  });
}
