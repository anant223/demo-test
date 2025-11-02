const express = require("express");
const router = express.Router();
const { body, param, query } = require("express-validator");
const { handleValidationErrors } = require("../middleware/validation");
const {
  requestVaultAccess,
  requestVaultAccessVerifyCodeGet,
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
  API_ROUTES.VAULT_ACCESS.REQUEST,
  [
    body("user_id").notEmpty().withMessage("User ID is required"),
    body("vehicle_number").notEmpty().withMessage("Vehicle number is required"),
    body("requester_id").notEmpty().withMessage("Requester ID is required"),
    body("security_code")
      .optional()
      .isString()
      .withMessage("Security code must be a string"),
  ],
  handleValidationErrors,
  requestVaultAccess
);

/**
 * @route   POST /vault-document-access/verify
 * @desc    Verify vault document access with security code verification
 * @access  Public (No authentication required as per requirements)
 */
router.post(
  API_ROUTES.VAULT_ACCESS.REQUEST_VERIFY,
  [
    body("user_id").notEmpty().withMessage("User ID is required"),
    body("vehicle_number").notEmpty().withMessage("Vehicle number is required"),
  ],
  handleValidationErrors,
  requestVaultAccessVerifyCodeGet
);

module.exports = router;
