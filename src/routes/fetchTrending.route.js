const express = require("express");
const router = express.Router();
const {
  handleValidationErrors,
} = require("../middleware/validation.js");
const {
  fetchTopTrendingVehicles,
} = require("../controllers/fetchTrendingController.js");

// Fetch Top Trending Vehicles - Get maximum 4 trending cars
router.post(
  "/add-vehicle-to-top_trending",
  [
    // No specific validation required for this endpoint
    handleValidationErrors,
  ],
  fetchTopTrendingVehicles
);

module.exports = router;

