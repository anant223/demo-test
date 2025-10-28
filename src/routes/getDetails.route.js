const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");
const { handleValidationErrors } = require("../middleware/validation");
const {
  getUserDetails,
  getMultipleUserDetails,
  getUserSummary,
} = require("../controllers/getDetailsController");
const { API_ROUTES } = require("../../constants/apiRoutes.js");

/**
 * Get Details Routes
 * Handles fetching user details based on details_type parameter
 */

/**
 * @route   POST /get-details
 * @desc    Get user details based on details_type
 * @access  Public (No authentication required as per requirements)
 */
router.post(
  API_ROUTES.GET_DETAILS.GET_DETAILS,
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
    body("details_type")
      .notEmpty()
      .withMessage("Details type is required")
      .isIn([
        "all",
        "basic_details",
        "public_details",
        "address_book",
        "emergency_contacts",
        "garage",
        "Device_id",
        "Account_status",
        "suspend_time",
        "chat_room",
      ])
      .withMessage(
        "Details type must be one of: all, basic_details, public_details, address_book, emergency_contacts, garage, Device_id, Account_status, suspend_time, chat_room"
      ),
  ],
  handleValidationErrors,
  getUserDetails
);

/**
 * @route   POST /get-details/multiple
 * @desc    Get multiple user details at once
 * @access  Public
 */
router.post(
  API_ROUTES.GET_DETAILS.MULTIPLE,
  [
    body("user_id")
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
    body("details_types")
      .isArray({ min: 1, max: 10 })
      .withMessage("Details types must be an array with 1-10 items")
      .custom((value) => {
        const validTypes = [
          "basic_details",
          "public_details",
          "address_book",
          "emergency_contacts",
          "garage",
          "Device_id",
          "Account_status",
          "suspend_time",
          "chat_room",
        ];

        for (const type of value) {
          if (!validTypes.includes(type)) {
            throw new Error(`Invalid details type: ${type}`);
          }
        }
        return true;
      }),
  ],
  handleValidationErrors,
  getMultipleUserDetails
);

/**
 * @route   GET /get-details/:user_id/summary
 * @desc    Get user summary (basic info only)
 * @access  Public
 */
router.get(
  API_ROUTES.GET_DETAILS.SUMMARY,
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
  getUserSummary
);

module.exports = router;
