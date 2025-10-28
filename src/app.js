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
const userDeletionRoutes = require("./routes/userDeletion.route.js");
const updateUserRoutes = require("./routes/updateUser.route.js");
const emergencyContactRoutes = require("./routes/emergencyContact.route.js");
const addressbookRoutes = require("./routes/addressbook.route.js");
const primaryContactRoutes = require("./routes/primaryContact.route.js");
const changePasswordRoutes = require("./routes/changePassword.route.js");
const getDetailsRoutes = require("./routes/getDetails.route.js");
const notificationRoutes = require("./routes/notification.route.js");
const notificationListRoutes = require("./routes/notificationList.route.js");
const accessCodeRoutes = require("./routes/accessCode.route.js");
const vaultAccessRoutes = require("./routes/vaultAccess.route.js");
const razorpayRoutes = require("./routes/razorpay.route.js");
const orderRoutes = require("./routes/order.route.js");
const reviewRoutes = require("./routes/review.route.js");
const chatRoutes = require("./routes/chat.route.js");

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
app.use("/api/v1/users", userDeletionRoutes);
app.use("/api", updateUserRoutes);
app.use("/api/v1", emergencyContactRoutes);
app.use("/api/v1", addressbookRoutes);
app.use("/api/v1/user", primaryContactRoutes);
app.use("/api/v1/user", changePasswordRoutes);
app.use("/", getDetailsRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/", notificationListRoutes);
app.use("/verify-access-document", accessCodeRoutes);
app.use("/vault-document-access", vaultAccessRoutes);
app.use("/razorpay", razorpayRoutes);
app.use("/api", orderRoutes);
app.use("/api", reviewRoutes);
app.use("/api", chatRoutes);

// For Vercel serverless functions
if (process.env.VERCEL === "1") {
  module.exports = app;
} else {
  // For local development
  const PORT = process.env.PORT || 3000;
  const http = require("http");

  // Create HTTP server
  const server = http.createServer(app);

  // Initialize Socket.IO
  const { Server } = require("socket.io");
  const io = new Server(server, {
    cors: {
      origin: "*", // Update this with your frontend URL in production
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Setup Socket.IO handlers
  const { setupSocketIO } = require("./socket/socketHandler.js");
  setupSocketIO(io);

  // Start server
  server.listen(PORT, () => {
    console.log(`🚀 ${INFO_MESSAGES.SERVER_STARTED} ${PORT}`);
    console.log(
      `📊 ${INFO_MESSAGES.HEALTH_CHECK}: http://localhost:${PORT}${API_ROUTES.HEALTH}`
    );
    console.log(`💬 Socket.IO server running on http://localhost:${PORT}`);
  });

  // Export server for potential use in other modules
  module.exports = { app, server, io };
}
