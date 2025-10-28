const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");
const { handleValidationErrors } = require("../middleware/validation");
const {
  requestPrimaryContactChange,
  verifyPrimaryContactChange,
  getPrimaryContactStatus,
} = require("../controllers/primaryContactController");
const { API_ROUTES } = require("../../constants/apiRoutes.js");

/**
 * Primary Contact Change Routes
 * Handles changing user's primary contact method (email or phone)
 */

/**
 * @route   POST /api/v1/user/change-primary-contact-request
 * @desc    Request primary contact change
 * @access  Public (No authentication required as per requirements)
 */
router.post(
  API_ROUTES.PRIMARY_CONTACT.CHANGE_REQUEST,
  [
    body("user_id")
      .notEmpty()
      .withMessage("User ID is required")
      .isLength({ min: 1, max: 100 })
      .withMessage("User ID must be between 1 and 100 characters")
      .custom((value) => {
        // Check if it's a valid email or phone number
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[0-9]{10}$/;

        if (!emailRegex.test(value) && !phoneRegex.test(value)) {
          throw new Error("User ID must be a valid email or phone number");
        }
        return true;
      }),
    body("set_primary")
      .notEmpty()
      .withMessage("Set primary is required")
      .isIn(["mobile", "email", "phone"])
      .withMessage("Set primary must be one of: mobile, email, phone"),
  ],
  handleValidationErrors,
  requestPrimaryContactChange
);

/**
 * @route   POST /api/v1/user/change-primary-contact-verification
 * @desc    Verify OTP and change primary contact
 * @access  Public
 */
router.post(
  API_ROUTES.PRIMARY_CONTACT.CHANGE_VERIFICATION,
  [
    body("user_id")
      .notEmpty()
      .withMessage("User ID is required")
      .isLength({ min: 1, max: 100 })
      .withMessage("User ID must be between 1 and 100 characters")
      .custom((value) => {
        // Check if it's a valid email or phone number
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[0-9]{10}$/;

        if (!emailRegex.test(value) && !phoneRegex.test(value)) {
          throw new Error("User ID must be a valid email or phone number");
        }
        return true;
      }),
    body("otp")
      .notEmpty()
      .withMessage("OTP is required")
      .isLength({ min: 4, max: 8 })
      .withMessage("OTP must be between 4 and 8 characters")
      .matches(/^[0-9]+$/)
      .withMessage("OTP must contain only numbers"),
  ],
  handleValidationErrors,
  verifyPrimaryContactChange
);

/**
 * @route   GET /api/v1/user/:user_id/primary-contact-status
 * @desc    Get primary contact status
 * @access  Public
 */
router.get(
  API_ROUTES.PRIMARY_CONTACT.GET_STATUS,
  [
    param("user_id")
      .notEmpty()
      .withMessage("User ID is required")
      .isLength({ min: 1, max: 100 })
      .withMessage("User ID must be between 1 and 100 characters")
      .custom((value) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[0-9]{10}$/;

        if (!emailRegex.test(value) && !phoneRegex.test(value)) {
          throw new Error("User ID must be a valid email or phone number");
        }
        return true;
      }),
  ],
  handleValidationErrors,
  getPrimaryContactStatus
);

module.exports = router;
