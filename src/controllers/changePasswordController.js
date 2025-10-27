const User = require("../models/User");
const bcrypt = require("bcryptjs");
const { SUCCESS_MESSAGES, ERROR_MESSAGES } = require("../../constants");

/**
 * Change Password Controller
 * Handles secure password change for authenticated users
 */

/**
 * Check if new password matches any of the old passwords
 * @param {Object} user - User object
 * @param {string} newPassword - New password to check
 * @returns {Promise<boolean>} - True if password matches any old password
 */
const checkOldPasswords = async (user, newPassword) => {
  const oldPasswords = [
    user.old_passwords.previous_password1,
    user.old_passwords.previous_password2,
    user.old_passwords.previous_password3,
    user.old_passwords.previous_password4,
  ].filter(password => password && password.trim() !== "");

  for (const oldPassword of oldPasswords) {
    const isMatch = await bcrypt.compare(newPassword, oldPassword);
    if (isMatch) {
      return true;
    }
  }
  return false;
};

/**
 * Update old passwords list
 * @param {Object} user - User object
 * @param {string} currentPassword - Current password to add to old passwords
 */
const updateOldPasswords = (user, currentPassword) => {
  // Shift passwords down the list
  user.old_passwords.previous_password4 = user.old_passwords.previous_password3;
  user.old_passwords.previous_password3 = user.old_passwords.previous_password2;
  user.old_passwords.previous_password2 = user.old_passwords.previous_password1;
  user.old_passwords.previous_password1 = currentPassword;
};

/**
 * Change user password
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const changePassword = async (req, res) => {
  try {
    const { user_id, old_password, new_password } = req.body;

    // Validate required fields
    if (!user_id || !old_password || !new_password) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Validate password strength
    if (new_password.length < 6) {
      return res.status(400).json({
        status: false,
        error_type: "password",
        message: ERROR_MESSAGES.PASSWORD_TOO_SHORT,
      });
    }

    // Check if new password is the same as old password
    if (old_password === new_password) {
      return res.status(400).json({
        status: false,
        error_type: "password",
        message: ERROR_MESSAGES.SAME_PASSWORD,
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

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(old_password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        status: false,
        error_type: "password",
        message: ERROR_MESSAGES.INVALID_CURRENT_PASSWORD,
      });
    }

    // Check if new password matches any of the old passwords
    const isOldPassword = await checkOldPasswords(user, new_password);
    if (isOldPassword) {
      return res.status(400).json({
        status: false,
        error_type: "password",
        message: ERROR_MESSAGES.OLD_PASSWORD_REUSE,
      });
    }

    // Store current password in old passwords list
    updateOldPasswords(user, user.basic_details.password);

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedNewPassword = await bcrypt.hash(new_password, salt);

    // Update user password
    user.basic_details.password = hashedNewPassword;
    await user.save();

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.PASSWORD_CHANGED_SUCCESSFULLY,
    });

  } catch (error) {
    console.error("Error in changePassword:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get password change history (for admin/debugging purposes)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getPasswordHistory = async (req, res) => {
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

    // Count old passwords
    const oldPasswords = [
      user.old_passwords.previous_password1,
      user.old_passwords.previous_password2,
      user.old_passwords.previous_password3,
      user.old_passwords.previous_password4,
    ].filter(password => password && password.trim() !== "");

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.PASSWORD_HISTORY_RETRIEVED,
      data: {
        total_old_passwords: oldPasswords.length,
        last_password_change: user.updated_at,
        password_strength: {
          min_length: 6,
          requires_uppercase: true,
          requires_lowercase: true,
          requires_number: true,
          requires_special_char: false,
        }
      }
    });

  } catch (error) {
    console.error("Error in getPasswordHistory:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} - Validation result
 */
const validatePasswordStrength = (password) => {
  const errors = [];
  
  if (password.length < 6) {
    errors.push("Password must be at least 6 characters long");
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter");
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter");
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain at least one number");
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
};

/**
 * Check password strength
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const checkPasswordStrength = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    const validation = validatePasswordStrength(password);
    
    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.PASSWORD_STRENGTH_CHECKED,
      data: {
        is_valid: validation.isValid,
        errors: validation.errors,
        strength_score: calculatePasswordStrength(password)
      }
    });

  } catch (error) {
    console.error("Error in checkPasswordStrength:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Calculate password strength score
 * @param {string} password - Password to score
 * @returns {number} - Strength score (0-100)
 */
const calculatePasswordStrength = (password) => {
  let score = 0;
  
  // Length score (0-40 points)
  if (password.length >= 6) score += 10;
  if (password.length >= 8) score += 10;
  if (password.length >= 12) score += 10;
  if (password.length >= 16) score += 10;
  
  // Character variety score (0-60 points)
  if (/[a-z]/.test(password)) score += 15;
  if (/[A-Z]/.test(password)) score += 15;
  if (/[0-9]/.test(password)) score += 15;
  if (/[^a-zA-Z0-9]/.test(password)) score += 15;
  
  return Math.min(score, 100);
};

module.exports = {
  changePassword,
  getPasswordHistory,
  checkPasswordStrength,
};
