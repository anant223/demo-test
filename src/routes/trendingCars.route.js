const express = require("express");
const router = express.Router();
const {
  handleValidationErrors,
  commonValidations,
} = require("../middleware/validation.js");
const {
  manageTrendingCars,
  getTrendingCarById,
} = require("../controllers/trendingCarsController.js");

// Trending Cars Management - Add, Delete, or Fetch trending cars
router.post(
  "/user/trending-cars",
  [
    commonValidations.hitType("hit_type"),
    handleValidationErrors,
  ],
  manageTrendingCars
);

// Get trending car by car_id
router.get(
  "/user/trending-cars/:car_id",
  [
    commonValidations.carIdParam("car_id"),
    handleValidationErrors,
  ],
  getTrendingCarById
);

module.exports = router;

