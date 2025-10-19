const express = require("express");
const router = express.Router();
const {
  handleValidationErrors,
  commonValidations,
} = require("../middleware/validation.js");
const {
  manageTipsTricks,
  getAllTips,
  getTipById,
  deleteTip,
} = require("../controllers/tipsTricksController.js");

// Manage Tips and Tricks - Add new tip or update existing tip
router.post(
  "/v1/tips-tricks",
  [
    // Optional validation for tip_id when provided
    commonValidations.optionalTipId("tip_id"),
    handleValidationErrors,
  ],
  manageTipsTricks
);

// Get All Tips and Tricks
router.get(
  "/v1/tips-tricks",
  [
    // No specific validation required for this endpoint
    handleValidationErrors,
  ],
  getAllTips
);

// Get Tip by ID
router.get(
  "/v1/tips-tricks/:tip_id",
  [
    commonValidations.tipIdParam("tip_id"),
    handleValidationErrors,
  ],
  getTipById
);

// Delete Tip
router.delete(
  "/v1/tips-tricks/:tip_id",
  [
    commonValidations.tipIdParam("tip_id"),
    handleValidationErrors,
  ],
  deleteTip
);

module.exports = router;

