const express = require("express");
const router = express.Router();
const {
  handleValidationErrors,
  commonValidations,
} = require("../middleware/validation.js");
const {
  fuelPrice,
  getAllFuelPrices,
  getFuelPriceByState,
} = require("../controllers/fuelController.js");

// Fuel Price Management - Get or Update fuel prices by state
// POST /api/v1/fuel-price
router.post(
  "/v1/fuel-price",
  [
    commonValidations.fuelState("state"),
    commonValidations.fuelPetrolPrice("petrol_price"),
    commonValidations.fuelDieselPrice("diesel_price"),
    commonValidations.fuelCngPrice("cng_price"),
    handleValidationErrors,
  ],
  fuelPrice
);

// Get All Fuel Prices - Get all fuel prices across all states
// GET /api/v1/fuel-price/all
router.get("/v1/fuel-price/all", getAllFuelPrices);

// Get Fuel Price by State - Get fuel price for a specific state
// GET /api/v1/fuel-price/:state
router.get(
  "/v1/fuel-price/:state",
  [
    commonValidations.fuelStateParam("state"),
    handleValidationErrors,
  ],
  getFuelPriceByState
);

module.exports = router;
