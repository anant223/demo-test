const express = require("express");
const router = express.Router();
const {
  createOrGetChat,
  getUserChats,
  getChatDetails,
  sendMessage,
  getMessages,
  updateMessageStatus,
  getUnreadCount,
} = require("../controllers/chatController.js");
const {
  handleValidationErrors,
  commonValidations,
} = require("../middleware/validation.js");
const { body, param, query } = require("express-validator");
const { VALIDATION_MESSAGES, API_ROUTES } = require("../../constants");

/**
 * Create or Get Chat
 * POST /api/chats
 */
router.post(
  API_ROUTES.CHAT.CREATE_OR_GET_CHAT,
  [
    body("user1").notEmpty().withMessage("User1 is required").isString().trim(),
    body("user2").notEmpty().withMessage("User2 is required").isString().trim(),
    body("user2").custom((value, { req }) => {
      if (value === req.body.user1) {
        throw new Error("User1 and User2 cannot be the same");
      }
      return true;
    }),
    handleValidationErrors,
  ],
  createOrGetChat
);

/**
 * Get User Chats
 * GET /api/chats/:userId
 */
router.get(
  API_ROUTES.CHAT.GET_USER_CHATS,
  [
    param("userId")
      .notEmpty()
      .withMessage("User ID is required")
      .isString()
      .trim(),
    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit must be between 1 and 100"),
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Page must be at least 1"),
    handleValidationErrors,
  ],
  getUserChats
);

/**
 * Get Chat Details
 * GET /api/chats/details/:chatId
 */
router.get(
  API_ROUTES.CHAT.GET_CHAT_DETAILS,
  [
    param("chatId")
      .notEmpty()
      .withMessage("Chat ID is required")
      .isMongoId()
      .withMessage("Invalid Chat ID"),
    handleValidationErrors,
  ],
  getChatDetails
);

/**
 * Send Message
 * POST /api/messages
 */
router.post(
  API_ROUTES.CHAT.SEND_MESSAGE,
  [
    body("chatId")
      .notEmpty()
      .withMessage("Chat ID is required")
      .isMongoId()
      .withMessage("Invalid Chat ID"),
    body("senderId")
      .notEmpty()
      .withMessage("Sender ID is required")
      .isString()
      .trim(),
    body("receiverId")
      .notEmpty()
      .withMessage("Receiver ID is required")
      .isString()
      .trim(),
    body("message")
      .notEmpty()
      .withMessage("Message is required")
      .isString()
      .trim(),
    body("attachments")
      .optional()
      .isArray()
      .withMessage("Attachments must be an array"),
    body("attachments.*").optional().isString().trim(),
    handleValidationErrors,
  ],
  sendMessage
);

/**
 * Get Messages
 * GET /api/messages/:chatId
 */
router.get(
  API_ROUTES.CHAT.GET_MESSAGES,
  [
    param("chatId")
      .notEmpty()
      .withMessage("Chat ID is required")
      .isMongoId()
      .withMessage("Invalid Chat ID"),
    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit must be between 1 and 100"),
    query("offset")
      .optional()
      .isInt({ min: 0 })
      .withMessage("Offset must be at least 0"),
    handleValidationErrors,
  ],
  getMessages
);

/**
 * Update Message Status
 * PATCH /api/messages/:messageId/status
 */
router.patch(
  API_ROUTES.CHAT.UPDATE_MESSAGE_STATUS,
  [
    param("messageId")
      .notEmpty()
      .withMessage("Message ID is required")
      .isMongoId()
      .withMessage("Invalid Message ID"),
    body("status")
      .notEmpty()
      .withMessage("Status is required")
      .isIn(["sent", "delivered", "seen"])
      .withMessage("Status must be sent, delivered, or seen"),
    handleValidationErrors,
  ],
  updateMessageStatus
);

/**
 * Get Unread Count
 * GET /api/messages/unread/:userId
 */
router.get(
  API_ROUTES.CHAT.UNREAD_COUNT,
  [
    param("userId")
      .notEmpty()
      .withMessage("User ID is required")
      .isString()
      .trim(),
    query("chatId").optional().isMongoId().withMessage("Invalid Chat ID"),
    handleValidationErrors,
  ],
  getUnreadCount
);

module.exports = router;
