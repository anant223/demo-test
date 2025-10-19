const express = require("express");
const router = express.Router();
const {
  handleValidationErrors,
} = require("../middleware/validation.js");
const {
  getAllTipsList,
} = require("../controllers/getTipsController.js");

// Get All Vehicle Tips & Tricks - Fetch complete list of tips and tricks
router.get(
  "/tips-tricks-list",
  [
    // No specific validation required for this endpoint
    handleValidationErrors,
  ],
  getAllTipsList
);

module.exports = router;

