const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");
const { handleValidationErrors } = require("../middleware/validation");
const {
  getNotificationList,
  getNotificationStats,
  markAllAsRead,
  deleteOldNotifications,
} = require("../controllers/notificationListController");
const { API_ROUTES } = require("../../constants/apiRoutes.js");

/**
 * Notification List Routes
 * Handles fetching notifications with pagination and filtering
 */

/**
 * @route   POST /notification_list
 * @desc    Get notification list with pagination and filtering
 * @access  Public (No authentication required as per requirements)
 */
router.post(
  API_ROUTES.NOTIFICATION_LIST_UPDATE.GET_LIST,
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
    body("page")
      .optional()
      .isString()
      .withMessage("Page must be a string")
      .custom((value) => {
        if (value && (isNaN(parseInt(value)) || parseInt(value) < 1)) {
          throw new Error("Page must be a positive number");
        }
        return true;
      }),
    body("limit")
      .optional()
      .isString()
      .withMessage("Limit must be a string")
      .custom((value) => {
        if (
          value &&
          (isNaN(parseInt(value)) ||
            parseInt(value) < 1 ||
            parseInt(value) > 100)
        ) {
          throw new Error("Limit must be between 1 and 100");
        }
        return true;
      }),
    body("type")
      .optional()
      .isIn(["otp", "all", "order", "doc_vault_access", "alert", "other"])
      .withMessage(
        "Type must be one of: otp, all, order, doc_vault_access, alert, other"
      ),
  ],
  handleValidationErrors,
  getNotificationList
);

/**
 * @route   GET /notification_list/:user_id/stats
 * @desc    Get notification statistics
 * @access  Public
 */
router.get(
  API_ROUTES.NOTIFICATION_LIST_UPDATE.STATS,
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
  getNotificationStats
);

/**
 * @route   POST /notification_list/:user_id/mark-all-read
 * @desc    Mark all notifications as read
 * @access  Public
 */
router.post(
  API_ROUTES.NOTIFICATION_LIST_UPDATE.MARK_ALL_READ,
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
  markAllAsRead
);

/**
 * @route   POST /notification_list/:user_id/delete-old
 * @desc    Delete old notifications
 * @access  Public
 */
router.post(
  API_ROUTES.NOTIFICATION_LIST_UPDATE.DELETE_OLD,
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
    body("days_old")
      .optional()
      .isInt({ min: 1, max: 365 })
      .withMessage("Days old must be between 1 and 365"),
  ],
  handleValidationErrors,
  deleteOldNotifications
);

module.exports = router;
