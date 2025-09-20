const express = require("express");
const router = express.Router();

// Base API route
router.get("/", (req, res) => {
  res.json({
    message: "DigiVahan Backend API",
    status: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

// Health check route
router.get("/health", (req, res) => {
  res.json({
    status: "OK",
    database: "Connected",
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
