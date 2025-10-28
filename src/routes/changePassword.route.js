const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");
const { handleValidationErrors } = require("../middleware/validation");
const {
  changePassword,
  getPasswordHistory,
  checkPasswordStrength,
} = require("../controllers/changePasswordController");
const { API_ROUTES } = require("../../constants/apiRoutes.js");

/**
 * Change Password Routes
 * Handles secure password change for authenticated users
 */

/**
 * @route   POST /api/v1/user/change-password
 * @desc    Change user password
 * @access  Public (No authentication required as per requirements)
 */
router.post(
  API_ROUTES.CHANGE_PASSWORD.CHANGE,
  [
    body("user_id")
      .notEmpty()
      .withMessage("User ID is required")
      .isLength({ min: 1, max: 100 })
      .withMessage("User ID must be between 1 and 100 characters")
      .custom((value) => {
        // Check if it's a valid email or phone number
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[0-9]{10}$/;

        if (!emailRegex.test(value) && !phoneRegex.test(value)) {
          throw new Error("User ID must be a valid email or phone number");
        }
        return true;
      }),
    body("old_password")
      .notEmpty()
      .withMessage("Old password is required")
      .isLength({ min: 1, max: 128 })
      .withMessage("Old password must be between 1 and 128 characters"),
    body("new_password")
      .notEmpty()
      .withMessage("New password is required")
      .isLength({ min: 6, max: 128 })
      .withMessage("New password must be between 6 and 128 characters")
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage(
        "New password must contain at least one uppercase letter, one lowercase letter, and one number"
      )
      .custom((value, { req }) => {
        // Check if new password is different from old password
        if (value === req.body.old_password) {
          throw new Error("New password must be different from old password");
        }
        return true;
      }),
  ],
  handleValidationErrors,
  changePassword
);

/**
 * @route   GET /api/v1/user/:user_id/password-history
 * @desc    Get password change history
 * @access  Public
 */
router.get(
  API_ROUTES.CHANGE_PASSWORD.PASSWORD_HISTORY,
  [
    param("user_id")
      .notEmpty()
      .withMessage("User ID is required")
      .isLength({ min: 1, max: 100 })
      .withMessage("User ID must be between 1 and 100 characters")
      .custom((value) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[0-9]{10}$/;

        if (!emailRegex.test(value) && !phoneRegex.test(value)) {
          throw new Error("User ID must be a valid email or phone number");
        }
        return true;
      }),
  ],
  handleValidationErrors,
  getPasswordHistory
);

/**
 * @route   POST /api/v1/user/check-password-strength
 * @desc    Check password strength
 * @access  Public
 */
router.post(
  API_ROUTES.CHANGE_PASSWORD.CHECK_STRENGTH,
  [
    body("password")
      .notEmpty()
      .withMessage("Password is required")
      .isLength({ min: 1, max: 128 })
      .withMessage("Password must be between 1 and 128 characters"),
  ],
  handleValidationErrors,
  checkPasswordStrength
);

module.exports = router;
