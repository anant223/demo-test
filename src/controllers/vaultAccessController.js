const AccessCode = require("../models/AccessCode");
const User = require("../models/User");
const { SUCCESS_MESSAGES, ERROR_MESSAGES } = require("../../constants");

/**
 * Vault Access Controller
 * Handles vault document access requests with security code verification
 */

/**
 * Request vault document access
 * If security_code is not provided: Creates a new access code
 * If security_code is provided: Verifies and returns documents
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const requestVaultAccess = async (req, res) => {
  try {
    const { user_id, vehicle_number, requester_id, security_code } = req.body;

    // Validate required fields
    if (!user_id || !vehicle_number || !requester_id) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message:
          ERROR_MESSAGES.INVALID_PARAMETER ||
          "You have entered invalid parameter",
      });
    }

    // Find user by email or phone
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "userId",
        message: ERROR_MESSAGES.USER_NOT_FOUND || "user not found",
      });
    }

    // Check if user is active and not deleted
    if (user.account_status === "DELETED") {
      return res.status(404).json({
        status: false,
        error_type: "userId",
        message: ERROR_MESSAGES.USER_NOT_FOUND || "user not found",
      });
    }

    // Check if user has garage and vehicles
    if (
      !user.garage ||
      !user.garage.vehicles ||
      user.garage.vehicles.length === 0
    ) {
      return res.status(404).json({
        status: false,
        error_type: "vehicle",
        message: ERROR_MESSAGES.VEHICLE_NOT_FOUND || "vehicle not found",
      });
    }

    // Find vehicle by vehicle_number in user's garage
    const vehicle = user.garage.vehicles.find(
      (v) =>
        v.vehicle_info?.vehicle_number?.toUpperCase() ===
        vehicle_number.toUpperCase()
    );

    if (!vehicle) {
      return res.status(404).json({
        status: false,
        error_type: "vehicle",
        message: ERROR_MESSAGES.VEHICLE_NOT_FOUND || "vehicle not found",
      });
    }

    // If security_code is provided, verify it and return documents
    if (security_code) {
      // Find active access code matching all criteria
      // Note: user_id in AccessCode is stored as email/phone (string), not ObjectId
      const accessCode = await AccessCode.findOne({
        user_id: user_id,
        requester_id: requester_id,
        vehicle_id: vehicle.vehicle_id,
        security_code: security_code,
        status: "ACTIVE",
      });

      if (!accessCode) {
        return res.status(404).json({
          status: false,
          error_type: "code",
          message: ERROR_MESSAGES.NO_REQUEST_RAISED || "No request raised",
        });
      }

      // Check if access code is expired
      if (accessCode.isExpired()) {
        accessCode.status = "EXPIRED";
        await accessCode.save();

        return res.status(400).json({
          status: false,
          error_type: "code",
          message:
            ERROR_MESSAGES.ACCESS_CODE_EXPIRED || "Access code has expired",
        });
      }

      // Check if access code can be used
      if (!accessCode.canBeUsed()) {
        return res.status(400).json({
          status: false,
          error_type: "code",
          message:
            ERROR_MESSAGES.ACCESS_CODE_ALREADY_USED ||
            "Access code has already been used",
        });
      }

      // Increment access count
      await accessCode.incrementAccess();

      // Format documents response with doc_id
      const documents = {
        rc: vehicle.vehicle_documents?.registration?.file_url || "",
        insurance: vehicle.vehicle_documents?.insurance?.file_url || "",
        puc: vehicle.vehicle_documents?.pollution?.file_url || "",
        other:
          vehicle.vehicle_documents?.other_documents?.map((doc) => ({
            doc_id: doc._id?.toString() || "",
            doc_name: doc.doc_name || "",
            doc_number: doc.doc_number || "",
            doc_url: doc.doc_url || "",
          })) || [],
      };

      // Return success response with documents
      return res.status(200).json({
        status: true,
        message:
          SUCCESS_MESSAGES.VAULT_ACCESS_GRANTED ||
          "Vault access granted successfully",
        data: {
          vehicle_number:
            vehicle.vehicle_info?.vehicle_number || vehicle_number,
          documents: documents,
        },
      });
    } else {
      // Security code not provided - Create new access code request

      // Cancel any existing active access codes for this vehicle and requester
      await AccessCode.updateMany(
        {
          user_id: user_id,
          requester_id: requester_id,
          vehicle_id: vehicle.vehicle_id,
          status: "ACTIVE",
        },
        { status: "CANCELLED" }
      );

      // Generate new security code (4-digit)
      const securityCode = AccessCode.generateSecurityCode();

      // Create new access code with 10 minutes expiry
      const accessCode = new AccessCode({
        user_id: user_id,
        requester_id: requester_id,
        vehicle_id: vehicle.vehicle_id,
        security_code: securityCode,
        vehicle_number: vehicle.vehicle_info?.vehicle_number || vehicle_number,
        expires_at: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes from now
        max_access_count: 1,
        request_ip: req.ip || req.connection.remoteAddress || "",
        user_agent: req.get("User-Agent") || "",
      });

      await accessCode.save();

      // Return success response - Request made successfully
      return res.status(200).json({
        status: true,
        message:
          SUCCESS_MESSAGES.VAULT_ACCESS_REQUEST_MADE ||
          "Request made successfully for the vehicle",
      });
    }
  } catch (error) {
    console.error("Error in requestVaultAccess:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue",
    });
  }
};

/**
 * Get access code for document sharing
 * Returns the security code and documents for the vehicle
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const requestVaultAccessVerifyCodeGet = async (req, res) => {
  try {
    const { user_id, vehicle_number } = req.body;

    // Validate required fields
    if (!user_id || !vehicle_number) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message:
          ERROR_MESSAGES.INVALID_PARAMETER ||
          "You have entered invalid parameter",
      });
    }

    // Find user by email or phone
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "userId",
        message: ERROR_MESSAGES.INVALID_USER_ID || "invalid user id",
      });
    }

    // Check if user is active and not deleted
    if (user.account_status === "DELETED") {
      return res.status(404).json({
        status: false,
        error_type: "userId",
        message: ERROR_MESSAGES.INVALID_USER_ID || "invalid user id",
      });
    }

    // Find vehicle by vehicle_number
    const vehicle = user.garage?.vehicles?.find(
      (v) =>
        v.vehicle_info?.vehicle_number?.toUpperCase() ===
        vehicle_number.toUpperCase()
    );

    if (!vehicle) {
      return res.status(404).json({
        status: false,
        error_type: "vehicle",
        message: ERROR_MESSAGES.VEHICLE_NOT_FOUND || "vehicle not found",
      });
    }

    // Find active access code for the vehicle (most recent one)
    const accessCode = await AccessCode.findOne({
      vehicle_id: vehicle.vehicle_id,
      status: "ACTIVE",
      expires_at: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!accessCode) {
      return res.status(404).json({
        status: false,
        error_type: "code",
        message: ERROR_MESSAGES.NO_REQUEST_RAISED || "No request raised",
      });
    }

    // Check if access code is expired (double check even though we filtered)
    if (accessCode.isExpired()) {
      accessCode.status = "EXPIRED";
      await accessCode.save();

      return res.status(400).json({
        status: false,
        error_type: "code",
        message:
          ERROR_MESSAGES.ACCESS_CODE_EXPIRED || "Access code has expired",
      });
    }

    // Format documents response
    const documents = {
      rc: vehicle.vehicle_documents?.registration?.file_url || "",
      insurance: vehicle.vehicle_documents?.insurance?.file_url || "",
      puc: vehicle.vehicle_documents?.pollution?.file_url || "",
      other:
        vehicle.vehicle_documents?.other_documents?.map((doc) => ({
          doc_name: doc.doc_name || "",
          doc_number: doc.doc_number || "",
          doc_url: doc.doc_url || "",
        })) || [],
    };

    // Return success response with security code and documents
    return res.status(200).json({
      message:
        SUCCESS_MESSAGES.VAULT_ACCESS_GRANTED ||
        "Vault access granted successfully",
      data: {
        vehicle_number: vehicle.vehicle_info?.vehicle_number || vehicle_number,
        security_code: accessCode.security_code,
        documents: documents,
      },
    });
  } catch (error) {
    console.error("Error in requestVaultAccessVerifyCodeGet:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue",
    });
  }
};

module.exports = {
  requestVaultAccess,
  requestVaultAccessVerifyCodeGet,
};
