const express = require("express");
const router = express.Router();
const { body, param, query } = require("express-validator");
const { handleValidationErrors } = require("../middleware/validation");
const {
  requestVaultAccess,
  getVaultAccessHistory,
  getVaultAccessStats,
  revokeVaultAccess,
} = require("../controllers/vaultAccessController");
const { API_ROUTES } = require("../../constants/apiRoutes.js");

/**
 * Vault Access Routes
 * Handles document access requests with security code verification
 */

/**
 * @route   POST /vault-document-access
 * @desc    Request vault document access with security code verification
 * @access  Public (No authentication required as per requirements)
 */
router.post(
  API_ROUTES.VAULT_ACCESS.BASE,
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
    body("vehicle_number")
      .notEmpty()
      .withMessage("Vehicle number is required")
      .isLength({ min: 8, max: 15 })
      .withMessage("Vehicle number must be between 8 and 15 characters")
      .matches(/^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{4}$/)
      .withMessage(
        "Vehicle number must follow standard format (e.g., MH12AB1234)"
      ),
    body("requester_id")
      .notEmpty()
      .withMessage("Requester ID is required")
      .isLength({ min: 1, max: 100 })
      .withMessage("Requester ID must be between 1 and 100 characters")
      .matches(/^[A-Za-z0-9_-]+$/)
      .withMessage(
        "Requester ID must contain only alphanumeric characters, hyphens, and underscores"
      ),
    body("security_code")
      .notEmpty()
      .withMessage("Security code is required")
      .isLength({ min: 4, max: 6 })
      .withMessage("Security code must be between 4 and 6 characters")
      .isNumeric()
      .withMessage("Security code must be numeric"),
  ],
  handleValidationErrors,
  requestVaultAccess
);

/**
 * @route   GET /vault-document-access/:user_id/history
 * @desc    Get vault access history for a user
 * @access  Public
 */
router.get(
  API_ROUTES.VAULT_ACCESS.GET_HISTORY,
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
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Page must be a positive integer"),
    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit must be between 1 and 100"),
  ],
  handleValidationErrors,
  getVaultAccessHistory
);

/**
 * @route   GET /vault-document-access/:user_id/stats
 * @desc    Get vault access statistics for a user
 * @access  Public
 */
router.get(
  API_ROUTES.VAULT_ACCESS.GET_STATS,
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
  getVaultAccessStats
);

/**
 * @route   POST /vault-document-access/revoke
 * @desc    Revoke vault access for a specific vehicle
 * @access  Public
 */
router.post(
  API_ROUTES.VAULT_ACCESS.REVOKE,
  [
    body("user_id")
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
    body("vehicle_number")
      .notEmpty()
      .withMessage("Vehicle number is required")
      .isLength({ min: 8, max: 15 })
      .withMessage("Vehicle number must be between 8 and 15 characters")
      .matches(/^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{4}$/)
      .withMessage(
        "Vehicle number must follow standard format (e.g., MH12AB1234)"
      ),
    body("security_code")
      .notEmpty()
      .withMessage("Security code is required")
      .isLength({ min: 4, max: 6 })
      .withMessage("Security code must be between 4 and 6 characters")
      .isNumeric()
      .withMessage("Security code must be numeric"),
  ],
  handleValidationErrors,
  revokeVaultAccess
);

module.exports = router;
