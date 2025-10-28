const express = require("express");
const router = express.Router();
const { body, param, query } = require("express-validator");
const { handleValidationErrors } = require("../middleware/validation");
const {
  sendNotification,
  getUserNotifications,
  markNotificationsAsRead,
  getUnreadCount,
  cleanupExpiredGuests,
} = require("../controllers/notificationController");
const { API_ROUTES } = require("../../constants/apiRoutes.js");

/**
 * Notification Routes
 * Handles sending notifications with OneSignal integration
 */

/**
 * @route   POST /api/notifications/send
 * @desc    Send notification with OneSignal integration
 * @access  Public (No authentication required as per requirements)
 */
router.post(
  API_ROUTES.NOTIFICATION.SEND,
  [
    body("sender_id")
      .notEmpty()
      .withMessage("Sender ID is required")
      .isMongoId()
      .withMessage("Sender ID must be a valid MongoDB ObjectId"),
    body("receiver_id")
      .notEmpty()
      .withMessage("Receiver ID is required")
      .isMongoId()
      .withMessage("Receiver ID must be a valid MongoDB ObjectId"),
    body("sender_pic")
      .optional()
      .isURL()
      .withMessage("Sender picture must be a valid URL"),
    body("sender_name")
      .notEmpty()
      .withMessage("Sender name is required")
      .isLength({ min: 1, max: 100 })
      .withMessage("Sender name must be between 1 and 100 characters"),
    body("notification_type")
      .notEmpty()
      .withMessage("Notification type is required")
      .isIn(["vehicle", "order", "doc_access", "chat", "other"])
      .withMessage(
        "Notification type must be one of: vehicle, order, doc_access, chat, other"
      ),
    body("notification_text")
      .notEmpty()
      .withMessage("Notification text is required")
      .isLength({ min: 1, max: 500 })
      .withMessage("Notification text must be between 1 and 500 characters"),
    body("link").optional().isURL().withMessage("Link must be a valid URL"),
    body("vehicle_or_item_id")
      .optional()
      .isLength({ min: 1, max: 100 })
      .withMessage("Vehicle or item ID must be between 1 and 100 characters"),
    body("chat_data")
      .optional()
      .isObject()
      .withMessage("Chat data must be an object"),
    body("chat_data.latitude")
      .optional()
      .isString()
      .withMessage("Latitude must be a string"),
    body("chat_data.longitude")
      .optional()
      .isString()
      .withMessage("Longitude must be a string"),
    body("chat_data.message")
      .optional()
      .isString()
      .isLength({ min: 1, max: 1000 })
      .withMessage("Message must be between 1 and 1000 characters"),
    body("chat_data.incident_proof_file")
      .optional()
      .isURL()
      .withMessage("Incident proof file must be a valid URL"),
    body("chat_room")
      .optional()
      .isMongoId()
      .withMessage("Chat room must be a valid MongoDB ObjectId"),
  ],
  handleValidationErrors,
  sendNotification
);

/**
 * @route   GET /api/notifications/:user_id
 * @desc    Get user notifications
 * @access  Public
 */
router.get(
  API_ROUTES.NOTIFICATION.GET_USER_NOTIFICATIONS,
  [
    param("user_id")
      .notEmpty()
      .withMessage("User ID is required")
      .isMongoId()
      .withMessage("User ID must be a valid MongoDB ObjectId"),
    query("notification_type")
      .optional()
      .isIn(["vehicle", "order", "doc_access", "chat", "other"])
      .withMessage(
        "Notification type must be one of: vehicle, order, doc_access, chat, other"
      ),
    query("is_read")
      .optional()
      .isBoolean()
      .withMessage("Is read must be a boolean"),
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Page must be a positive integer"),
    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit must be between 1 and 100"),
  ],
  handleValidationErrors,
  getUserNotifications
);

/**
 * @route   POST /api/notifications/:user_id/mark-read
 * @desc    Mark notifications as read
 * @access  Public
 */
router.post(
  API_ROUTES.NOTIFICATION.MARK_READ,
  [
    param("user_id")
      .notEmpty()
      .withMessage("User ID is required")
      .isMongoId()
      .withMessage("User ID must be a valid MongoDB ObjectId"),
    body("notification_ids")
      .isArray({ min: 1 })
      .withMessage("Notification IDs must be a non-empty array")
      .custom((value) => {
        for (const id of value) {
          if (!id || typeof id !== "string") {
            throw new Error("All notification IDs must be valid strings");
          }
        }
        return true;
      }),
  ],
  handleValidationErrors,
  markNotificationsAsRead
);

/**
 * @route   GET /api/notifications/:user_id/unread-count
 * @desc    Get unread notification count
 * @access  Public
 */
router.get(
  API_ROUTES.NOTIFICATION.UNREAD_COUNT,
  [
    param("user_id")
      .notEmpty()
      .withMessage("User ID is required")
      .isMongoId()
      .withMessage("User ID must be a valid MongoDB ObjectId"),
  ],
  handleValidationErrors,
  getUnreadCount
);

/**
 * @route   POST /api/notifications/cleanup-expired-guests
 * @desc    Cleanup expired guest notifications
 * @access  Public
 */
router.post(API_ROUTES.NOTIFICATION.CLEANUP, cleanupExpiredGuests);

module.exports = router;
