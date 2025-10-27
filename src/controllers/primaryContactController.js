const User = require("../models/User");
const OTP = require("../models/OTP");
const { SUCCESS_MESSAGES, ERROR_MESSAGES } = require("../../constants");
const { generateOTP, sendOTP } = require("../utils/otpUtils");
const crypto = require("crypto");

/**
 * Primary Contact Change Controller
 * Handles changing user's primary contact method (email or phone)
 */

/**
 * Generate unique verification ID
 * @returns {string} - Unique verification ID
 */
const generateVerificationId = () => {
  return "PCV" + crypto.randomBytes(4).toString('hex').toUpperCase();
};

/**
 * Request primary contact change
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const requestPrimaryContactChange = async (req, res) => {
  try {
    const { user_id, set_primary } = req.body;

    // Validate required fields
    if (!user_id || !set_primary) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Validate set_primary
    if (!["mobile", "email", "phone"].includes(set_primary)) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Normalize set_primary to handle both "mobile" and "phone"
    const targetPrimary = set_primary === "mobile" ? "phone" : set_primary;

    // Find user by email or phone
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

    // Check if target contact is already primary
    if (targetPrimary === "email" && user.basic_details.is_email_primary) {
      return res.status(400).json({
        status: false,
        error_type: "primary",
        message: ERROR_MESSAGES.EMAIL_ALREADY_PRIMARY,
      });
    }

    if (targetPrimary === "phone" && user.basic_details.is_phone_number_primary) {
      return res.status(400).json({
        status: false,
        error_type: "primary",
        message: ERROR_MESSAGES.PHONE_ALREADY_PRIMARY,
      });
    }

    // Check if target contact is verified
    if (targetPrimary === "email" && !user.basic_details.is_email_verified) {
      return res.status(400).json({
        status: false,
        error_type: "email",
        message: ERROR_MESSAGES.EMAIL_NOT_VERIFIED,
      });
    }

    if (targetPrimary === "phone" && !user.basic_details.phone_number_verified) {
      return res.status(400).json({
        status: false,
        error_type: "phone",
        message: ERROR_MESSAGES.PHONE_NOT_VERIFIED,
      });
    }

    // Determine current primary contact for OTP sending
    let currentPrimaryContact = "";
    let currentPrimaryType = "";
    let otpChannel = "";

    if (user.basic_details.is_email_primary) {
      currentPrimaryContact = user.basic_details.email;
      currentPrimaryType = "email";
      otpChannel = "EMAIL";
    } else if (user.basic_details.is_phone_number_primary) {
      currentPrimaryContact = user.basic_details.phone_number;
      currentPrimaryType = "phone";
      otpChannel = "PHONE";
    } else {
      // If no primary is set, this shouldn't happen in normal flow
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.NO_PRIMARY_CONTACT_SET,
      });
    }

    // Generate OTP and verification ID
    const otpCode = generateOTP();
    const verificationId = generateVerificationId();

    // Create OTP record
    const otpRecord = new OTP({
      contact: currentPrimaryContact,
      otp_code: otpCode,
      otp_channel: otpChannel,
      verification_id: verificationId,
      expires_at: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      is_used: false,
    });

    await otpRecord.save();

    // Store verification data in user document for verification step
    user.primary_contact_change_request = {
      verification_id: verificationId,
      target_primary: targetPrimary,
      current_primary: currentPrimaryType,
      requested_at: new Date(),
    };

    await user.save();

    // Send OTP to current primary contact
    try {
      await sendOTP(currentPrimaryContact, otpCode, otpChannel);
    } catch (error) {
      console.error("Error sending OTP:", error);
      return res.status(500).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.OTP_SEND_FAILED,
      });
    }

    // Prepare response message
    let message = "";
    if (currentPrimaryType === "email") {
      message = SUCCESS_MESSAGES.OTP_SENT_EMAIL.replace("{email}", currentPrimaryContact);
    } else {
      message = SUCCESS_MESSAGES.OTP_SENT_PHONE.replace("{phone}", currentPrimaryContact);
    }

    return res.status(200).json({
      status: true,
      success_type: "otp_sent",
      message: message,
      verification_endpoint: "https://digivahan.in/api/v1/user/change-primary-contact-verification",
    });

  } catch (error) {
    console.error("Error in requestPrimaryContactChange:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Verify OTP and change primary contact
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const verifyPrimaryContactChange = async (req, res) => {
  try {
    const { user_id, otp } = req.body;

    // Validate required fields
    if (!user_id || !otp) {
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

    // Check if there's a pending primary contact change request
    if (!user.primary_contact_change_request) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.NO_PENDING_PRIMARY_CHANGE,
      });
    }

    const { verification_id, target_primary } = user.primary_contact_change_request;

    // Find OTP record
    const otpRecord = await OTP.findOne({
      verification_id: verification_id,
      is_used: false,
    });

    if (!otpRecord) {
      return res.status(400).json({
        status: false,
        error_type: "otp",
        message: ERROR_MESSAGES.INVALID_OTP,
      });
    }

    // Check if OTP is expired
    if (otpRecord.isExpired()) {
      return res.status(400).json({
        status: false,
        error_type: "otp",
        message: ERROR_MESSAGES.OTP_EXPIRED,
      });
    }

    // Verify OTP
    if (otpRecord.otp_code !== otp) {
      return res.status(400).json({
        status: false,
        error_type: "otp",
        message: ERROR_MESSAGES.INVALID_OTP,
      });
    }

    // Mark OTP as used
    otpRecord.is_used = true;
    await otpRecord.save();

    // Update primary contact flags
    if (target_primary === "email") {
      // Set email as primary, unset phone as primary
      user.basic_details.is_email_primary = true;
      user.basic_details.is_phone_number_primary = false;
    } else if (target_primary === "phone") {
      // Set phone as primary, unset email as primary
      user.basic_details.is_phone_number_primary = true;
      user.basic_details.is_email_primary = false;
    }

    // Clear the primary contact change request
    user.primary_contact_change_request = undefined;
    await user.save();

    // Prepare success message
    let message = "";
    if (target_primary === "email") {
      message = SUCCESS_MESSAGES.EMAIL_SET_AS_PRIMARY;
    } else {
      message = SUCCESS_MESSAGES.PHONE_SET_AS_PRIMARY;
    }

    return res.status(200).json({
      status: true,
      message: message,
    });

  } catch (error) {
    console.error("Error in verifyPrimaryContactChange:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get primary contact status
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getPrimaryContactStatus = async (req, res) => {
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

    // Prepare response data
    const responseData = {
      email: {
        address: user.basic_details.email,
        is_primary: user.basic_details.is_email_primary,
        is_verified: user.basic_details.is_email_verified,
      },
      phone: {
        number: user.basic_details.phone_number,
        is_primary: user.basic_details.is_phone_number_primary,
        is_verified: user.basic_details.phone_number_verified,
      },
      pending_change: user.primary_contact_change_request ? {
        target_primary: user.primary_contact_change_request.target_primary,
        requested_at: user.primary_contact_change_request.requested_at,
      } : null,
    };

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.PRIMARY_CONTACT_STATUS_RETRIEVED,
      data: responseData,
    });

  } catch (error) {
    console.error("Error in getPrimaryContactStatus:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

module.exports = {
  requestPrimaryContactChange,
  verifyPrimaryContactChange,
  getPrimaryContactStatus,
};
