const Notification = require("../models/Notification");
const User = require("../models/User");
const { SUCCESS_MESSAGES, ERROR_MESSAGES } = require("../../constants");

/**
 * Notification List Controller
 * Handles fetching notifications with pagination and filtering
 */

/**
 * Get notification list with pagination and filtering
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getNotificationList = async (req, res) => {
  try {
    const { user_id, page = "1", limit = "20", type = "all" } = req.body;

    // Validate required fields
    if (!user_id) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Validate page and limit
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    if (isNaN(pageNum) || pageNum < 1) {
      return res.status(400).json({
        status: false,
        error_type: "page",
        message: ERROR_MESSAGES.INVALID_PAGE_NUMBER,
      });
    }

    if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
      return res.status(400).json({
        status: false,
        error_type: "page",
        message: ERROR_MESSAGES.INVALID_LIMIT,
      });
    }

    // Validate type
    const validTypes = ["otp", "all", "order", "doc_vault_access", "alert", "other"];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_NOTIFICATION_TYPE,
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

    // Check if user is active and not deleted
    if (user.account_status === "DELETED") {
      return res.status(403).json({
        status: false,
        error_type: "user_id",
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Build query
    const query = { receiver_id: user._id };

    // Apply type filter
    if (type !== "all") {
      // Map the type to notification_type values
      const typeMapping = {
        "otp": "otp",
        "order": "order",
        "doc_vault_access": "doc_access",
        "alert": "alert",
        "other": "other"
      };

      if (typeMapping[type]) {
        query.notification_type = typeMapping[type];
      }
    }

    // Calculate pagination
    const skip = (pageNum - 1) * limitNum;

    // Get total count for pagination
    const totalCount = await Notification.countDocuments(query);
    const totalPages = Math.ceil(totalCount / limitNum);

    // Check if page exists
    if (pageNum > totalPages && totalPages > 0) {
      return res.status(400).json({
        status: false,
        error_type: "page",
        message: ERROR_MESSAGES.NO_PAGE_AVAILABLE,
      });
    }

    // Check if page limit reached
    if (pageNum > 1000) { // Reasonable limit for pages
      return res.status(400).json({
        status: false,
        error_type: "page",
        message: ERROR_MESSAGES.PAGE_LIMIT_REACHED,
      });
    }

    // Get notifications with pagination
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate("sender_id", "basic_details.first_name basic_details.last_name basic_details.profile_pic_url")
      .lean();

    // Format notifications for response
    const formattedNotifications = notifications.map(notification => {
      const sender = notification.sender_id;
      const senderName = sender ? 
        `${sender.basic_details?.first_name || ""} ${sender.basic_details?.last_name || ""}`.trim() || "Unknown User" :
        notification.sender_name || "Guest";

      const senderPic = sender ? 
        sender.basic_details?.profile_pic_url || "" :
        notification.sender_pic || "";

      return {
        notification_id: notification._id.toString(),
        receiver_id: notification.receiver_id.toString(),
        sender_id: notification.sender_id ? notification.sender_id.toString() : "",
        sender_pic: senderPic,
        sender_name: senderName,
        sent_time: notification.sent_time || notification.createdAt,
        notification_type: notification.notification_type,
        notification_text: notification.notification_text,
        link: notification.link || "",
        vehicle_or_item_id: notification.vehicle_or_item_id || "",
        chat_data: {
          chat_room_id: notification.chat_room_id || "",
          latitude: notification.chat_data?.latitude || "",
          longitude: notification.chat_data?.longitude || "",
          message: notification.chat_data?.message || "",
          incident_proof_file: notification.chat_data?.incident_proof_file || ""
        },
        is_read: notification.is_read,
        created_at: notification.createdAt,
        updated_at: notification.updatedAt
      };
    });

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.NOTIFICATION_LIST_RETRIEVED,
      current_page: pageNum.toString(),
      total_page: totalPages.toString(),
      notifications: formattedNotifications,
      pagination_info: {
        current_page: pageNum,
        total_pages: totalPages,
        total_count: totalCount,
        per_page: limitNum,
        has_next: pageNum < totalPages,
        has_prev: pageNum > 1,
        next_page: pageNum < totalPages ? pageNum + 1 : null,
        prev_page: pageNum > 1 ? pageNum - 1 : null
      }
    });

  } catch (error) {
    console.error("Error in getNotificationList:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get notification statistics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getNotificationStats = async (req, res) => {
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
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "user_id",
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Check if user is active and not deleted
    if (user.account_status === "DELETED") {
      return res.status(403).json({
        status: false,
        error_type: "user_id",
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Get notification statistics
    const stats = await Notification.aggregate([
      { $match: { receiver_id: user._id } },
      {
        $group: {
          _id: "$notification_type",
          count: { $sum: 1 },
          unread_count: {
            $sum: { $cond: [{ $eq: ["$is_read", false] }, 1, 0] }
          }
        }
      }
    ]);

    // Get total counts
    const totalCount = await Notification.countDocuments({ receiver_id: user._id });
    const unreadCount = await Notification.countDocuments({ 
      receiver_id: user._id, 
      is_read: false 
    });

    // Format statistics
    const typeStats = {};
    stats.forEach(stat => {
      typeStats[stat._id] = {
        total: stat.count,
        unread: stat.unread_count
      };
    });

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.NOTIFICATION_STATS_RETRIEVED,
      data: {
        total_notifications: totalCount,
        unread_notifications: unreadCount,
        by_type: typeStats,
        read_percentage: totalCount > 0 ? Math.round(((totalCount - unreadCount) / totalCount) * 100) : 0
      }
    });

  } catch (error) {
    console.error("Error in getNotificationStats:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Mark all notifications as read
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const markAllAsRead = async (req, res) => {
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
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "user_id",
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Check if user is active and not deleted
    if (user.account_status === "DELETED") {
      return res.status(403).json({
        status: false,
        error_type: "user_id",
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Mark all notifications as read
    const result = await Notification.updateMany(
      { receiver_id: user._id, is_read: false },
      { is_read: true }
    );

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.ALL_NOTIFICATIONS_MARKED_AS_READ,
      data: {
        modified_count: result.modifiedCount
      }
    });

  } catch (error) {
    console.error("Error in markAllAsRead:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Delete old notifications
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const deleteOldNotifications = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { days_old = 30 } = req.body;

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

    // Check if user is active and not deleted
    if (user.account_status === "DELETED") {
      return res.status(403).json({
        status: false,
        error_type: "user_id",
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Calculate cutoff date
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(days_old));

    // Delete old notifications
    const result = await Notification.deleteMany({
      receiver_id: user._id,
      createdAt: { $lt: cutoffDate }
    });

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.OLD_NOTIFICATIONS_DELETED,
      data: {
        deleted_count: result.deletedCount,
        cutoff_date: cutoffDate
      }
    });

  } catch (error) {
    console.error("Error in deleteOldNotifications:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

module.exports = {
  getNotificationList,
  getNotificationStats,
  markAllAsRead,
  deleteOldNotifications,
};
