const express = require("express");
const router = express.Router();
const {
  handleValidationErrors,
  commonValidations,
} = require("../middleware/validation.js");
const {
  qrBenefitVideos,
  getAllQRVideos,
  getQRVideoById,
} = require("../controllers/qrVideosController.js");

// QR Benefit Videos - Manipulate QR service benefit videos list
router.post(
  "/qr-benefit-videos",
  [
    // Optional validation for all parameters since behavior depends on which parameters are provided
    commonValidations.optionalTutorialVideoId("tutorial_video_id"),
    commonValidations.optionalVideoTitle("title"),
    commonValidations.optionalTutorialVideo("tutorial_video"),
    commonValidations.optionalTutorialThumbnail("tutorial_thumbnail"),
    handleValidationErrors,
  ],
  qrBenefitVideos
);

// Get All QR Videos - Get all QR benefit videos
router.get(
  "/qr-benefit-videos",
  getAllQRVideos
);

// Get QR Video by ID - Get specific QR video
router.get(
  "/qr-benefit-videos/:tutorial_video_id",
  [
    commonValidations.tutorialVideoIdParam("tutorial_video_id"),
    handleValidationErrors,
  ],
  getQRVideoById
);

module.exports = router;
