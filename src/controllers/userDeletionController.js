const User = require("../models/User");
const UserDeletion = require("../models/UserDeletion");
const QRAssignment = require("../models/QRAssignment");
const { SUCCESS_MESSAGES, ERROR_MESSAGES } = require("../../constants");

/**
 * User Deletion Controller
 * Handles user account deletion requests and management
 */

/**
 * Initiate user deletion process
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const initiateUserDeletion = async (req, res) => {
  try {
    const { user_id, deletion_time_in_days, deletion_type, reason } = req.body;

    // Validate required fields
    if (!user_id || !deletion_time_in_days || !deletion_type || !reason) {
      return res.status(400).json({
        status: false,
        error_type: "validation",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Validate deletion_type
    if (!["all", "status"].includes(deletion_type)) {
      return res.status(400).json({
        status: false,
        error_type: "validation",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Validate deletion_time_in_days
    const deletionDays = parseInt(deletion_time_in_days);
    if (isNaN(deletionDays) || deletionDays < 0 || deletionDays > 30) {
      return res.status(400).json({
        status: false,
        error_type: "validation",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Find user by email or phone
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Check if user is already pending deletion
    const existingDeletion = await UserDeletion.findByUserId(user_id);
    if (existingDeletion) {
      return res.status(409).json({
        status: false,
        message: ERROR_MESSAGES.DELETION_ALREADY_REQUESTED,
        deletion_date: existingDeletion.deletion_date,
      });
    }

    // Calculate deletion date
    let deletionDate;
    if (deletionDays === 0) {
      // Immediate deletion
      deletionDate = new Date();
    } else {
      // Schedule deletion
      deletionDate = new Date();
      deletionDate.setDate(deletionDate.getDate() + deletionDays);
    }

    // Get user's QR IDs for tracking
    const qrAssignments = await QRAssignment.find({ user_id: user._id.toString() });
    const qrIds = qrAssignments.map(assignment => assignment.qr_id);

    // Create deletion record
    const userDeletion = new UserDeletion({
      user_id: user_id,
      deletion_type: deletion_type,
      deletion_time_in_days: deletionDays,
      deletion_date: deletionDate,
      reason: reason,
      qr_ids: qrIds,
    });

    await userDeletion.save();

    // Update user status
    await user.scheduleDeletion(deletionDate);

    // Block QR codes
    if (qrIds.length > 0) {
      await QRAssignment.updateMany(
        { user_id: user._id.toString() },
        { status: "inactive" }
      );
    }

    // Prepare response message
    let message;
    if (deletionDays === 0) {
      message = SUCCESS_MESSAGES.USER_DELETION_IMMEDIATE;
    } else {
      message = SUCCESS_MESSAGES.USER_DELETION_SCHEDULED.replace("{days}", deletionDays);
    }

    return res.status(200).json({
      status: true,
      message: message,
      deletion_date: deletionDate.toISOString(),
    });

  } catch (error) {
    console.error("Error in initiateUserDeletion:", error);
    return res.status(500).json({
      status: false,
      error_type: "server",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Cancel user deletion (called when user logs in during deletion period)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const cancelUserDeletion = async (req, res) => {
  try {
    const { user_id } = req.body;

    if (!user_id) {
      return res.status(400).json({
        status: false,
        error_type: "validation",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Find user
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Check if user is pending deletion
    if (!user.isPendingDeletion()) {
      return res.status(400).json({
        status: false,
        message: ERROR_MESSAGES.DELETION_NOT_PENDING,
      });
    }

    // Cancel deletion
    await user.cancelDeletion();
    await UserDeletion.cancelDeletion(user_id);

    // Reactivate QR codes
    const qrAssignments = await QRAssignment.find({ user_id: user._id.toString() });
    if (qrAssignments.length > 0) {
      await QRAssignment.updateMany(
        { user_id: user._id.toString() },
        { status: "active" }
      );
    }

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.USER_DELETION_CANCELLED,
    });

  } catch (error) {
    console.error("Error in cancelUserDeletion:", error);
    return res.status(500).json({
      status: false,
      error_type: "server",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Process pending deletions (called by cron job)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const processPendingDeletions = async (req, res) => {
  try {
    const currentDate = new Date();
    
    // Find users pending deletion
    const pendingDeletions = await UserDeletion.findPendingDeletions(currentDate);
    
    let processedCount = 0;
    let errorCount = 0;

    for (const deletion of pendingDeletions) {
      try {
        const user = await User.findByEmailOrPhone(deletion.user_id);
        
        if (!user) {
          // User not found, mark deletion as completed
          await deletion.complete();
          continue;
        }

        if (deletion.deletion_type === "all") {
          // Delete all user data except QR IDs
          await deleteUserData(user);
        } else {
          // Only update status to deleted
          await user.completeDeletion();
        }

        // Mark deletion as completed
        await deletion.complete();
        processedCount++;

      } catch (error) {
        console.error(`Error processing deletion for user ${deletion.user_id}:`, error);
        errorCount++;
      }
    }

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.DELETION_PROCESS_COMPLETED,
      processed: processedCount,
      errors: errorCount,
    });

  } catch (error) {
    console.error("Error in processPendingDeletions:", error);
    return res.status(500).json({
      status: false,
      error_type: "server",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Delete all user data except QR IDs
 * @param {Object} user - User object
 */
const deleteUserData = async (user) => {
  try {
    // Update user status to deleted
    await user.completeDeletion();

    // Clear user data but keep the user record for QR reference
    await User.findByIdAndUpdate(user._id, {
      $unset: {
        "basic_details.profile_pic_url": 1,
        "public_details": 1,
        "old_passwords": 1,
        "live_tracking": 1,
        "notifications": 1,
        "my_orders": 1,
        "address_book": 1,
        "chat_box": 1,
        "emergency_contacts": 1,
        "garage": 1,
      },
      $set: {
        "basic_details.first_name": "Deleted",
        "basic_details.last_name": "User",
        "basic_details.email": `deleted_${user._id}@deleted.com`,
        "basic_details.phone_number": `deleted_${user._id}`,
        "basic_details.password": "deleted",
        "is_active": false,
        "is_logged_in": false,
        "suspended_until": null,
        "suspension_reason": "",
      }
    });

    // Note: QR assignments are kept but marked as inactive
    // This allows tracking of QR codes even after user deletion

  } catch (error) {
    console.error("Error in deleteUserData:", error);
    throw error;
  }
};

/**
 * Get user deletion status
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getUserDeletionStatus = async (req, res) => {
  try {
    const { user_id } = req.params;

    if (!user_id) {
      return res.status(400).json({
        status: false,
        error_type: "validation",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Find user
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Find deletion record
    const deletion = await UserDeletion.findByUserId(user_id);

    return res.status(200).json({
      status: true,
      data: {
        account_status: user.account_status,
        deletion_date: user.deletion_date,
        qr_id_status: user.qr_id_status,
        deletion_record: deletion ? {
          deletion_type: deletion.deletion_type,
          deletion_date: deletion.deletion_date,
          reason: deletion.reason,
          status: deletion.status,
        } : null,
      },
    });

  } catch (error) {
    console.error("Error in getUserDeletionStatus:", error);
    return res.status(500).json({
      status: false,
      error_type: "server",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

module.exports = {
  initiateUserDeletion,
  cancelUserDeletion,
  processPendingDeletions,
  getUserDeletionStatus,
};
