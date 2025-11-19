const Notification = require("../models/Notification");
const User = require("../models/User");
const TempUser = require("../models/TempUser");
const { SUCCESS_MESSAGES, ERROR_MESSAGES } = require("../../constants");
const crypto = require("crypto");

/**
 * Notification Controller
 * Handles sending notifications with OneSignal integration
 */

/**
 * Generate unique guest ID
 * @returns {string} - Unique guest ID
 */
const generateGuestId = () => {
  return "GUEST" + crypto.randomBytes(4).toString("hex").toUpperCase();
};

/**
 * Send OneSignal notification
 * @param {Object} notificationData - Notification data
 * @param {string} playerId - OneSignal player ID
 * @returns {Promise<Object>} - OneSignal response
 */
const sendOneSignalNotification = async (notificationData, playerId) => {
  try {
    // OneSignal API configuration
    const oneSignalAppId = process.env.ONE_SIGNAL_APP_ID;
    const oneSignalApiKey = process.env.ONE_SIGNAL_API_KEY;

    if (!oneSignalAppId || !oneSignalApiKey) {
      throw new Error("OneSignal configuration not found");
    }

    const notificationPayload = {
      app_id: oneSignalAppId,
      include_player_ids: [playerId],
      headings: { en: notificationData.sender_name },
      contents: { en: notificationData.notification_text },
      data: {
        notification_type: notificationData.notification_type,
        link: notificationData.link,
        vehicle_or_item_id: notificationData.vehicle_or_item_id,
        sender_id: notificationData.sender_id,
        receiver_id: notificationData.receiver_id,
        chat_room_id: notificationData.chat_room_id || "",
      },
      small_icon: notificationData.sender_pic || "ic_notification",
      large_icon: notificationData.sender_pic || "ic_notification",
      android_accent_color: "FF0000FF",
      priority: 10,
      ttl: 3600, // 1 hour
    };

    // Add chat data if present
    if (notificationData.chat_data) {
      notificationPayload.data.chat_data = notificationData.chat_data;
    }

    const response = await fetch("https://onesignal.com/api/v1/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${oneSignalApiKey}`,
      },
      body: JSON.stringify(notificationPayload),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.errors ? result.errors.join(", ") : "OneSignal API error"
      );
    }

    return result;
  } catch (error) {
    console.error("OneSignal notification error:", error);
    throw error;
  }
};

/**
 * Create or get temp user for guest notifications
 * @param {string} guestId - Guest ID
 * @returns {Promise<Object>} - Temp user object
 */
const createOrGetTempUser = async (guestId) => {
  try {
    let tempUser = await TempUser.findOne({ guest_id: guestId });

    if (!tempUser) {
      tempUser = new TempUser({
        guest_id: guestId,
        player_id: `TEMP_${crypto.randomBytes(8).toString("hex")}`,
        expires_at: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      });
      await tempUser.save();
    }

    return tempUser;
  } catch (error) {
    console.error("Error creating temp user:", error);
    throw error;
  }
};

/**
 * Send notification
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const sendNotification = async (req, res) => {
  try {
    const {
      sender_id,
      receiver_id,
      sender_pic,
      sender_name,
      notification_type,
      notification_text,
      notification_title,
      issue_type,
      link,
      vehicle_or_item_id,
      chat_data,
      message: chatMessage,
      incident_proof_file,
      chat_room,
      chat_room_id,
    } = req.body;

    // Validate required fields
    if (
      !sender_id ||
      !receiver_id ||
      !sender_name ||
      !notification_type ||
      !notification_text ||
      !notification_title
    ) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Validate notification_type
    const validNotificationTypes = [
      "vehicle",
      "order",
      "doc_access",
      "chat",
      "other",
    ];
    if (!validNotificationTypes.includes(notification_type)) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Check if receiver exists
    const receiver = await User.findByEmailOrPhone(receiver_id);

    if (!receiver) {
      // Receiver user not found - return error
      return res.status(404).json({
        status: false,
        error_type: "receiver_id",
        message:
          ERROR_MESSAGES.USER_DOES_NOT_EXIST || "Receiver user not found",
      });
    }

    // Get player ID from user's device data
    let playerId = "";
    const deviceData = await require("../models/DeviceData").findOne({
      user_id: receiver_id,
    });

    if (!deviceData || !deviceData.player_id) {
      // Device not found - will save in-app notification but skip push
      playerId = null; // No push notification will be sent
    } else {
      playerId = deviceData.player_id;
    }

    // Prepare chat_data - merge top-level message and incident_proof_file with chat_data
    let finalChatData = chat_data || {};
    if (chatMessage !== undefined) {
      finalChatData.message = chatMessage;
    }
    if (incident_proof_file !== undefined) {
      finalChatData.incident_proof_file = incident_proof_file;
    }
    // Only set chat_data if it has any content
    if (Object.keys(finalChatData).length === 0) {
      finalChatData = null;
    }

    // Create notification record
    const notificationData = {
      sender_id,
      receiver_id: receiver_id,
      sender_pic: sender_pic || "",
      sender_name,
      notification_type,
      notification_text,
      notification_title: notification_title || "",
      issue_type: issue_type || "",
      link: link || "",
      vehicle_or_item_id: vehicle_or_item_id || "",
      chat_data: finalChatData,
      chat_room: chat_room || null,
      chat_room_id: chat_room_id || "",
    };

    const notification = new Notification(notificationData);
    await notification.save();

    // Send OneSignal notification (only if playerId exists)
    let oneSignalResponse = null;
    let oneSignalStatus = {
      push_sent: false,
      push_status: "skipped",
      push_error: null,
      one_signal_id: null,
    };

    if (playerId) {
      try {
        oneSignalResponse = await sendOneSignalNotification(
          notificationData,
          playerId
        );
        await notification.markAsSent(oneSignalResponse);
        oneSignalStatus.push_sent = true;
        oneSignalStatus.push_status = "success";
        oneSignalStatus.one_signal_id = oneSignalResponse?.id || null;
        console.log(
          "✅ OneSignal notification sent successfully:",
          oneSignalResponse?.id
        );
      } catch (oneSignalError) {
        console.error("❌ OneSignal error:", oneSignalError);
        oneSignalStatus.push_status = "failed";
        oneSignalStatus.push_error =
          oneSignalError.message || "OneSignal API error";
        // Continue even if OneSignal fails - notification is still stored
      }
    } else {
      // No device found - notification saved but no push sent
      oneSignalStatus.push_status = "no_device";
      oneSignalStatus.push_error = "Device/player_id not found for receiver";
      console.log(
        "⚠️ Device not found - notification saved in-app only (no push sent)"
      );
    }

    // Prepare response
    const responseData = {
      Notification_attampet: notification.notification_attempt,
      notification_id: notification._id.toString(),
      sent_time: notification.sent_time || new Date().toISOString(),
      one_signal_status: oneSignalStatus,
    };

    // Add chat_room_id if it exists and has a value
    if (chat_room_id && chat_room_id !== "") {
      responseData.chat_room_id = chat_room_id;
    } else if (chat_room && chat_room !== "") {
      responseData.chat_room_id = chat_room;
    }

    let message = SUCCESS_MESSAGES.NOTIFICATION_SENT_SUCCESSFULLY;
    if (chat_data) {
      message = SUCCESS_MESSAGES.NOTIFICATION_SENT_SUCCESSFULLY_CHAT;
    }

    return res.status(200).json({
      status: true,
      message: message,
      data: responseData,
    });
  } catch (error) {
    console.error("Error in sendNotification:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get user notifications
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getUserNotifications = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { notification_type, is_read, page = 1, limit = 20 } = req.query;

    if (!user_id) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Check if user exists
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "user_id",
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }
    // Build query
    const query = { receiver_id: user_id };

    if (notification_type) {
      query.notification_type = notification_type;
    }

    if (is_read !== undefined) {
      query.is_read = is_read === "true";
    }

    // Get notifications with pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Fetch sender information for each unique sender_id
    const uniqueSenderIds = [
      ...new Set(notifications.map((n) => n.sender_id).filter((id) => id)),
    ];
    const senderMap = new Map();

    for (const senderId of uniqueSenderIds) {
      try {
        const sender = await User.findByEmailOrPhone(senderId);
        if (sender) {
          senderMap.set(senderId, {
            _id: sender._id,
            basic_details: {
              first_name: sender.basic_details?.first_name || "",
              last_name: sender.basic_details?.last_name || "",
              profile_pic_url: sender.basic_details?.profile_pic_url || "",
            },
          });
        }
      } catch (error) {
        console.error(`Error fetching sender ${senderId}:`, error);
      }
    }

    // Attach sender information to notifications
    const notificationsWithSenders = notifications.map((notification) => {
      const notificationObj = notification.toObject();
      // Keep the original sender_id as string (mobile number/email)
      const originalSenderId = notification.sender_id;
      
      // Add sender details if available
      if (originalSenderId && senderMap.has(originalSenderId)) {
        notificationObj.sender = senderMap.get(originalSenderId);
      } else {
        notificationObj.sender = null;
      }
      
      // Ensure sender_id is always present as the original string value (mobile number/email)
      notificationObj.sender_id = originalSenderId;
      
      // Both notification_text and notification_title are separate fields and will be returned as-is
      
      // Only include chat_room_id if it exists and has a value
      if (!notificationObj.chat_room_id || notificationObj.chat_room_id === "") {
        delete notificationObj.chat_room_id;
      }
      
      // Extract and return message and incident_proof_file from chat_data
      if (notificationObj.chat_data) {
        // Extract message and incident_proof_file to top level if they exist
        if (notificationObj.chat_data.message) {
          notificationObj.message = notificationObj.chat_data.message;
        }
        if (notificationObj.chat_data.incident_proof_file) {
          notificationObj.incident_proof_file = notificationObj.chat_data.incident_proof_file;
        }
        
        // Keep chat_data as is - it contains all chat-related fields
        // Remove empty chat_data if all fields are empty

        delete notificationObj.chat_data.latitude;
        delete notificationObj.chat_data.longitude;

        if (!notificationObj.chat_data.message && 
            !notificationObj.chat_data.latitude && 
            !notificationObj.chat_data.longitude && 
            !notificationObj.chat_data.incident_proof_file) {
          delete notificationObj.chat_data;
        }
      }
      
      // Only include issue_type if it exists and has a value
      if (!notificationObj.issue_type || notificationObj.issue_type === "") {
        delete notificationObj.issue_type;
      }
      
      // Only include notification_title if it exists and has a value
      if (!notificationObj.notification_title || notificationObj.notification_title === "") {
        delete notificationObj.notification_title;
      }
      
      // Only include chat_room if it exists
      if (!notificationObj.chat_room) {
        delete notificationObj.chat_room;
      }
      
      return notificationObj;
    });

    const totalCount = await Notification.countDocuments(query);

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.NOTIFICATIONS_RETRIEVED,
      data: {
        notifications: notificationsWithSenders,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(totalCount / parseInt(limit)),
          total_count: totalCount,
          has_next: skip + notifications.length < totalCount,
          has_prev: parseInt(page) > 1,
        },
      },
    });
  } catch (error) {
    console.error("Error in getUserNotifications:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Mark notifications as read
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const markNotificationsAsRead = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { notification_ids } = req.body;

    if (!user_id || !notification_ids || !Array.isArray(notification_ids)) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Check if user exists
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "user_id",
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Mark notifications as read
    const result = await Notification.markAsRead(notification_ids, user_id);

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.NOTIFICATIONS_MARKED_AS_READ,
      data: {
        modified_count: result.modifiedCount,
      },
    });
  } catch (error) {
    console.error("Error in markNotificationsAsRead:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get unread notification count
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getUnreadCount = async (req, res) => {
  try {
    const { user_id } = req.params;

    if (!user_id) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Check if user exists
    const user = await User.findById(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "user_id",
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Get unread count
    const unreadCount = await Notification.getUnreadCount(user_id);

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.UNREAD_COUNT_RETRIEVED,
      data: {
        unread_count: unreadCount,
      },
    });
  } catch (error) {
    console.error("Error in getUnreadCount:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Cleanup expired guest notifications
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const cleanupExpiredGuests = async (req, res) => {
  try {
    const result = await Notification.cleanupExpiredGuests();

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.EXPIRED_GUESTS_CLEANED_UP,
      data: {
        deleted_count: result.deletedCount,
      },
    });
  } catch (error) {
    console.error("Error in cleanupExpiredGuests:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

module.exports = {
  sendNotification,
  getUserNotifications,
  markNotificationsAsRead,
  getUnreadCount,
  cleanupExpiredGuests,
};
