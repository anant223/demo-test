const express = require("express");
const router = express.Router();
const {
  handleValidationErrors,
  commonValidations,
} = require("../middleware/validation.js");
const {
  compareVehicles,
  getComparisonById,
  getComparisonByCarIds,
  deleteComparison,
} = require("../controllers/vehicleComparisonController.js");

// Compare Vehicles - Create comparison between 2 vehicles or get all comparisons
router.post(
  "/vehicles/compare",
  [
    // Optional validation for car IDs when provided
    commonValidations.optionalCarId("car_1"),
    commonValidations.optionalCarId("car_2"),
    handleValidationErrors,
  ],
  compareVehicles
);

// Get Comparison by ID
router.get(
  "/vehicles/compare/:comparison_id",
  [
    commonValidations.comparisonIdParam("comparison_id"),
    handleValidationErrors,
  ],
  getComparisonById
);

// Get Comparison by Car IDs
router.get(
  "/vehicles/compare/cars/:car_1/:car_2",
  [
    commonValidations.carIdParam("car_1"),
    commonValidations.carIdParam("car_2"),
    handleValidationErrors,
  ],
  getComparisonByCarIds
);

// Delete Comparison
router.delete(
  "/vehicles/compare/:comparison_id",
  [
    commonValidations.comparisonIdParam("comparison_id"),
    handleValidationErrors,
  ],
  deleteComparison
);

module.exports = router;

