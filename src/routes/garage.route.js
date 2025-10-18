const express = require("express");
const router = express.Router();
const {
  handleValidationErrors,
  commonValidations,
} = require("../middleware/validation.js");
const {
  addVehicle,
  getGarage,
  removeVehicle,
} = require("../controllers/garageController.js");

// Add Vehicle to Garage - Fetch vehicle data from RTO and save to user's garage
router.post(
  "/v1/garage/add-vehicle",
  [
    commonValidations.userId("user_id"),
    commonValidations.vehicleNumber("vehicle_number"),
    handleValidationErrors,
  ],
  addVehicle
);

// Get User's Garage - Get all vehicles in user's garage
router.get(
  "/v1/garage/:user_id",
  [
    commonValidations.userIdParam("user_id"),
    handleValidationErrors,
  ],
  getGarage
);

// Remove Vehicle from Garage - Remove a vehicle from user's garage
router.post(
  "/v1/garage/remove-vehicle",
  [
    commonValidations.userId("user_id"),
    commonValidations.vehicleNumber("vehicle_number"),
    handleValidationErrors,
  ],
  removeVehicle
);

module.exports = router;
