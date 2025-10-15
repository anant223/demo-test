const express = require("express");
const router = express.Router();
const {
  handleValidationErrors,
  commonValidations,
} = require("../middleware/validation.js");
const {
  generateQRCode,
  getQRCodeDetails,
  validateQRCode,
} = require("../controllers/qrController.js");

// Generate QR Code - Generate QR codes based on provided parameters
router.post(
  "/generate-qr",
  [
    commonValidations.qrGenererId("generer_id"),
    commonValidations.qrUnit("qr_unit"),
    commonValidations.qrGeneratedBy("genreated_by"),
    handleValidationErrors,
  ],
  generateQRCode
);

// Get QR Code Details - Get details of a specific QR code
router.get("/qr/:qrId", getQRCodeDetails);

// Validate QR Code - Validate a QR code and return its data
router.post("/validate-qr", validateQRCode);

module.exports = router;
