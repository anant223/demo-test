const Chat = require("../models/Chat");
const Message = require("../models/Message");
const { ERROR_MESSAGES, SUCCESS_MESSAGES } = require("../../constants");

/**
 * Create or Get Chat
 * POST /api/chats
 */
const createOrGetChat = async (req, res) => {
  try {
    const { user1, user2 } = req.body;

    // Validate participants
    if (!user1 || !user2 || user1 === user2) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    // Find or create chat
    const chat = await Chat.findOrCreateChat(user1, user2);

    res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.CHAT_CREATED || "Chat retrieved successfully",
      data: chat,
    });
  } catch (error) {
    console.error("Create/Get chat error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue.",
    });
  }
};

/**
 * Get User Chats
 * GET /api/chats/:userId
 */
const getUserChats = async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 50, page = 1 } = req.query;

    if (!userId) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    const result = await Chat.getUserChats(userId, {
      limit: parseInt(limit),
      skip: (parseInt(page) - 1) * parseInt(limit),
    });

    res.status(200).json({
      status: true,
      message:
        SUCCESS_MESSAGES.CHATS_RETRIEVED || "Chats retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Get user chats error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue.",
    });
  }
};

/**
 * Get Chat by ID
 * GET /api/chats/details/:chatId
 */
const getChatDetails = async (req, res) => {
  try {
    const { chatId } = req.params;

    if (!chatId) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    const chat = await Chat.findById(chatId);

    if (!chat) {
      return res.status(404).json({
        status: false,
        error_type: "Chat not found",
        message: "Chat not found",
      });
    }

    res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.CHAT_RETRIEVED || "Chat retrieved successfully",
      data: chat,
    });
  } catch (error) {
    console.error("Get chat details error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue.",
    });
  }
};

/**
 * Send Message
 * POST /api/messages
 */
const sendMessage = async (req, res) => {
  try {
    const { chatId, senderId, receiverId, message, attachments } = req.body;

    // Validate required fields
    if (!chatId || !senderId || !receiverId || !message) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    // Create message
    const newMessage = new Message({
      chatId,
      senderId,
      receiverId,
      message: message.trim(),
      attachments: attachments || [],
      status: "sent",
      timestamp: new Date(),
    });

    await newMessage.save();

    // Update chat last message
    await Chat.findByIdAndUpdate(
      chatId,
      {
        lastMessage: {
          text: message,
          timestamp: new Date(),
        },
        updated_at: new Date(),
      },
      { new: true }
    );

    res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.MESSAGE_SENT || "Message sent successfully",
      data: newMessage,
    });
  } catch (error) {
    console.error("Send message error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue.",
    });
  }
};

/**
 * Get Messages
 * GET /api/messages/:chatId
 */
const getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    if (!chatId) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    const result = await Message.getChatMessages(chatId, {
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    // Reverse messages to show oldest first
    result.messages.reverse();

    res.status(200).json({
      status: true,
      message:
        SUCCESS_MESSAGES.MESSAGES_RETRIEVED ||
        "Messages retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Get messages error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue.",
    });
  }
};

/**
 * Update Message Status
 * PATCH /api/messages/:messageId/status
 */
const updateMessageStatus = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ["sent", "delivered", "seen"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    const message = await Message.findByIdAndUpdate(
      messageId,
      { $set: { status } },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({
        status: false,
        error_type: "Message not found",
        message: "Message not found",
      });
    }

    res.status(200).json({
      status: true,
      message:
        SUCCESS_MESSAGES.MESSAGE_STATUS_UPDATED ||
        "Message status updated successfully",
      data: message,
    });
  } catch (error) {
    console.error("Update message status error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue.",
    });
  }
};

/**
 * Get Unread Message Count
 * GET /api/messages/unread/:userId
 */
const getUnreadCount = async (req, res) => {
  try {
    const { userId } = req.params;
    const { chatId } = req.query;

    if (!userId) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    const count = await Message.getUnreadCount(userId, chatId);

    res.status(200).json({
      status: true,
      message:
        SUCCESS_MESSAGES.UNREAD_COUNT_RETRIEVED ||
        "Unread count retrieved successfully",
      data: { unreadCount: count },
    });
  } catch (error) {
    console.error("Get unread count error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue.",
    });
  }
};

module.exports = {
  createOrGetChat,
  getUserChats,
  getChatDetails,
  sendMessage,
  getMessages,
  updateMessageStatus,
  getUnreadCount,
};
