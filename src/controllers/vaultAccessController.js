const AccessCode = require("../models/AccessCode");
const User = require("../models/User");
const { SUCCESS_MESSAGES, ERROR_MESSAGES } = require("../../constants");

/**
 * Vault Access Controller
 * Handles document access requests with security code verification
 */

/**
 * Request vault document access
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const requestVaultAccess = async (req, res) => {
  try {
    const { user_id, vehicle_number, requester_id, security_code } = req.body;

    // Validate required fields
    if (!user_id || !vehicle_number || !requester_id || !security_code) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Find user by email or phone
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "userId",
        message: ERROR_MESSAGES.INVALID_USER_ID,
      });
    }

    // Check if user is active and not deleted
    if (user.account_status === "DELETED") {
      return res.status(403).json({
        status: false,
        error_type: "userId",
        message: ERROR_MESSAGES.INVALID_USER_ID,
      });
    }

    // Find vehicle by vehicle number in user's garage
    const vehicle = user.garage?.vehicles?.find(
      v => v.vehicle_info?.vehicle_number === vehicle_number
    );
    
    if (!vehicle) {
      return res.status(404).json({
        status: false,
        error_type: "vehicle",
        message: ERROR_MESSAGES.VEHICLE_NOT_FOUND,
      });
    }

    // Find active access code for the vehicle
    const accessCode = await AccessCode.findActiveCode(vehicle.vehicle_id, security_code);
    if (!accessCode) {
      return res.status(403).json({
        status: false,
        error_type: "vehicle",
        message: ERROR_MESSAGES.UNAUTHORIZED_ACCESS,
      });
    }

    // Verify requester_id matches the access code
    if (accessCode.user_id.toString() !== user._id.toString()) {
      return res.status(403).json({
        status: false,
        error_type: "vehicle",
        message: ERROR_MESSAGES.UNAUTHORIZED_ACCESS,
      });
    }

    // Check if access code can be used
    if (!accessCode.canBeUsed()) {
      if (accessCode.isExpired()) {
        return res.status(403).json({
          status: false,
          error_type: "vehicle",
          message: ERROR_MESSAGES.ACCESS_CODE_EXPIRED,
        });
      }
      
      if (accessCode.status === "USED") {
        return res.status(403).json({
          status: false,
          error_type: "vehicle",
          message: ERROR_MESSAGES.ACCESS_CODE_ALREADY_USED,
        });
      }

      return res.status(403).json({
        status: false,
        error_type: "vehicle",
        message: ERROR_MESSAGES.UNAUTHORIZED_ACCESS,
      });
    }

    // Increment access count
    await accessCode.incrementAccess();

    // Format documents response
    const documents = {
      rc: vehicle.vehicle_documents?.registration?.file_url || "",
      insurance: vehicle.vehicle_documents?.insurance?.file_url || "",
      puc: vehicle.vehicle_documents?.pollution?.file_url || "",
      other: (vehicle.vehicle_documents?.other_documents || []).map((doc, index) => ({
        doc_id: `doc_${vehicle.vehicle_id}_${index}`,
        doc_name: doc.doc_name || "",
        doc_number: doc.doc_number || "",
        doc_url: doc.doc_url || ""
      }))
    };

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.VAULT_ACCESS_GRANTED,
      data: {
        vehicle_number: vehicle_number,
        documents: documents,
        access_info: {
          requester_id: requester_id,
          security_code: security_code,
          access_count: accessCode.access_count,
          max_access_count: accessCode.max_access_count,
          expires_at: accessCode.expires_at
        }
      }
    });

  } catch (error) {
    console.error("Error in requestVaultAccess:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get vault access history
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getVaultAccessHistory = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { page = 1, limit = 20 } = req.query;

    if (!user_id) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Find user by email or phone
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "userId",
        message: ERROR_MESSAGES.INVALID_USER_ID,
      });
    }

    // Check if user is active and not deleted
    if (user.account_status === "DELETED") {
      return res.status(403).json({
        status: false,
        error_type: "userId",
        message: ERROR_MESSAGES.INVALID_USER_ID,
      });
    }

    // Get access history with pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const accessHistory = await AccessCode.find({ user_id: user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    const totalCount = await AccessCode.countDocuments({ user_id: user._id });

    // Format access history
    const formattedHistory = accessHistory.map(access => ({
      vehicle_id: access.vehicle_id,
      vehicle_number: access.vehicle_number,
      security_code: access.security_code,
      status: access.status,
      access_count: access.access_count,
      max_access_count: access.max_access_count,
      created_at: access.createdAt,
      expires_at: access.expires_at,
      used_at: access.used_at
    }));

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.VAULT_ACCESS_HISTORY_RETRIEVED,
      data: {
        access_history: formattedHistory,
        pagination: {
          current_page: pageNum,
          total_pages: Math.ceil(totalCount / limitNum),
          total_count: totalCount,
          has_next: skip + accessHistory.length < totalCount,
          has_prev: pageNum > 1
        }
      }
    });

  } catch (error) {
    console.error("Error in getVaultAccessHistory:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get vault access statistics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getVaultAccessStats = async (req, res) => {
  try {
    const { user_id } = req.params;

    if (!user_id) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Find user by email or phone
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "userId",
        message: ERROR_MESSAGES.INVALID_USER_ID,
      });
    }

    // Check if user is active and not deleted
    if (user.account_status === "DELETED") {
      return res.status(403).json({
        status: false,
        error_type: "userId",
        message: ERROR_MESSAGES.INVALID_USER_ID,
      });
    }

    // Get access statistics
    const stats = await AccessCode.aggregate([
      { $match: { user_id: user._id } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          total_accesses: { $sum: "$access_count" }
        }
      }
    ]);

    // Get total counts
    const totalCodes = await AccessCode.countDocuments({ user_id: user._id });
    const activeCodes = await AccessCode.countDocuments({ 
      user_id: user._id, 
      status: "ACTIVE",
      expires_at: { $gt: new Date() }
    });
    const usedCodes = await AccessCode.countDocuments({ 
      user_id: user._id, 
      status: "USED" 
    });
    const expiredCodes = await AccessCode.countDocuments({ 
      user_id: user._id, 
      status: "EXPIRED" 
    });

    // Format statistics
    const statusStats = {};
    stats.forEach(stat => {
      statusStats[stat._id] = {
        count: stat.count,
        total_accesses: stat.total_accesses
      };
    });

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.VAULT_ACCESS_STATS_RETRIEVED,
      data: {
        total_codes: totalCodes,
        active_codes: activeCodes,
        used_codes: usedCodes,
        expired_codes: expiredCodes,
        by_status: statusStats,
        success_rate: totalCodes > 0 ? Math.round((usedCodes / totalCodes) * 100) : 0
      }
    });

  } catch (error) {
    console.error("Error in getVaultAccessStats:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Revoke vault access
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const revokeVaultAccess = async (req, res) => {
  try {
    const { user_id, vehicle_number, security_code } = req.body;

    if (!user_id || !vehicle_number || !security_code) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Find user by email or phone
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "userId",
        message: ERROR_MESSAGES.INVALID_USER_ID,
      });
    }

    // Check if user is active and not deleted
    if (user.account_status === "DELETED") {
      return res.status(403).json({
        status: false,
        error_type: "userId",
        message: ERROR_MESSAGES.INVALID_USER_ID,
      });
    }

    // Find vehicle by vehicle number
    const vehicle = user.garage?.vehicles?.find(
      v => v.vehicle_info?.vehicle_number === vehicle_number
    );
    
    if (!vehicle) {
      return res.status(404).json({
        status: false,
        error_type: "vehicle",
        message: ERROR_MESSAGES.VEHICLE_NOT_FOUND,
      });
    }

    // Find and revoke access code
    const result = await AccessCode.updateMany(
      { 
        user_id: user._id,
        vehicle_id: vehicle.vehicle_id,
        security_code: security_code,
        status: "ACTIVE"
      },
      { status: "CANCELLED" }
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({
        status: false,
        error_type: "vehicle",
        message: ERROR_MESSAGES.NO_ACTIVE_ACCESS_CODE,
      });
    }

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.VAULT_ACCESS_REVOKED,
      data: {
        vehicle_number: vehicle_number,
        security_code: security_code,
        revoked_count: result.modifiedCount
      }
    });

  } catch (error) {
    console.error("Error in revokeVaultAccess:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

module.exports = {
  requestVaultAccess,
  getVaultAccessHistory,
  getVaultAccessStats,
  revokeVaultAccess,
};
