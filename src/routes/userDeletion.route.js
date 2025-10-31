const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");
const { handleValidationErrors } = require("../middleware/validation");
const {
  initiateUserDeletion,
  cancelUserDeletion,
  processPendingDeletions,
  getUserDeletionStatus,
} = require("../controllers/userDeletionController");
const { API_ROUTES } = require("../../constants/apiRoutes.js");

/**
 * User Deletion Routes
 * Handles user account deletion requests and management
 */

/**
 * @route   DELETE /api/v1/users/initiate-deletion
 * @desc    Initiate user deletion process
 * @access  Public (No authentication required as per requirements)
 */
router.delete(
  API_ROUTES.USER.INITIATE_DELETION,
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
    body("deletion_time_in_days")
      .notEmpty()
      .withMessage("Deletion time in days is required")
      .isInt({ min: 0, max: 30 })
      .withMessage("Deletion time in days must be between 0 and 30"),
    body("deletion_type")
      .notEmpty()
      .withMessage("Deletion type is required")
      .isIn(["all", "status"])
      .withMessage("Deletion type must be either 'all' or 'status'"),
    body("reason")
      .notEmpty()
      .withMessage("Reason is required")
      .isLength({ min: 5, max: 500 })
      .withMessage("Reason must be between 5 and 500 characters")
      .trim(),
  ],
  handleValidationErrors,
  initiateUserDeletion
);

/**
 * @route   POST /api/v1/users/cancel-deletion
 * @desc    Cancel user deletion (called when user logs in during deletion period)
 * @access  Public
 */
router.post(
  API_ROUTES.USER.CANCEL_DELETION,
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
  ],
  handleValidationErrors,
  cancelUserDeletion
);

/**
 * @route   POST /api/v1/users/process-deletions
 * @desc    Process pending deletions (cron job endpoint)
 * @access  Public (should be protected in production)
 */
router.post(API_ROUTES.USER.PROCESS_DELETIONS, processPendingDeletions);

/**
 * @route   GET /api/v1/users/:user_id/deletion-status
 * @desc    Get user deletion status
 * @access  Public
 */
router.get(
  API_ROUTES.USER.DELETION_STATUS,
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
  getUserDeletionStatus
);

module.exports = router;
