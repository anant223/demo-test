const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");
const { handleValidationErrors } = require("../middleware/validation");
const {
  manageEmergencyContact,
  getEmergencyContacts,
  getEmergencyContact,
} = require("../controllers/emergencyContactController");
const { API_ROUTES } = require("../../constants/apiRoutes.js");

/**
 * Emergency Contact Routes
 * Handles CRUD operations for user emergency contacts
 */

/**
 * @route   POST /api/v1/emergency-contact
 * @desc    Manage emergency contacts (add, edit, delete)
 * @access  Public (Basic auth as per requirements)
 */
router.post(
  API_ROUTES.EMERGENCY_CONTACT.MANAGE,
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
    body("hit_type")
      .notEmpty()
      .withMessage("Hit type is required")
      .isIn(["add", "edit", "delete"])
      .withMessage("Hit type must be one of: add, edit, delete"),
    body("contact_id")
      .optional()
      .isLength({ min: 1, max: 50 })
      .withMessage("Contact ID must be between 1 and 50 characters")
      .custom((value, { req }) => {
        // Contact ID is required for edit and delete operations
        if (["edit", "delete"].includes(req.body.hit_type) && !value) {
          throw new Error(
            "Contact ID is required for edit and delete operations"
          );
        }
        return true;
      }),
    body("profile_pic")
      .optional()
      .custom((value) => {
        if (value && !value.startsWith("data:image/")) {
          throw new Error("Profile picture must be a valid base64 image");
        }
        return true;
      }),
    body("first_name")
      .optional()
      .isLength({ min: 1, max: 50 })
      .withMessage("First name must be between 1 and 50 characters")
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage("First name can only contain letters and spaces")
      .custom((value, { req }) => {
        // First name is required for add operation
        if (req.body.hit_type === "add" && (!value || value.trim() === "")) {
          throw new Error("First name is required for add operation");
        }
        return true;
      }),
    body("last_name")
      .optional()
      .isLength({ min: 1, max: 50 })
      .withMessage("Last name must be between 1 and 50 characters")
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage("Last name can only contain letters and spaces")
      .custom((value, { req }) => {
        // Last name is required for add operation
        if (req.body.hit_type === "add" && (!value || value.trim() === "")) {
          throw new Error("Last name is required for add operation");
        }
        return true;
      }),
    body("relation")
      .optional()
      .isLength({ min: 1, max: 50 })
      .withMessage("Relation must be between 1 and 50 characters")
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage("Relation can only contain letters and spaces")
      .custom((value, { req }) => {
        // Relation is required for add operation
        if (req.body.hit_type === "add" && (!value || value.trim() === "")) {
          throw new Error("Relation is required for add operation");
        }
        return true;
      }),
    body("phone_number")
      .optional()
      .isLength({ min: 10, max: 15 })
      .withMessage("Phone number must be between 10 and 15 characters")
      .matches(/^[\+]?[0-9\s\-\(\)]+$/)
      .withMessage(
        "Phone number must contain only digits, spaces, hyphens, parentheses, and optional + sign"
      )
      .custom((value, { req }) => {
        // Phone number is required for add operation
        if (req.body.hit_type === "add" && (!value || value.trim() === "")) {
          throw new Error("Phone number is required for add operation");
        }
        return true;
      }),
    body("email")
      .optional()
      .isEmail()
      .withMessage("Please provide a valid email address")
      .normalizeEmail(),
  ],
  handleValidationErrors,
  manageEmergencyContact
);

/**
 * @route   GET /api/v1/emergency-contact/:user_id
 * @desc    Get all emergency contacts for a user
 * @access  Public
 */
router.get(
  API_ROUTES.EMERGENCY_CONTACT.GET_CONTACTS,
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
  getEmergencyContacts
);

/**
 * @route   GET /api/v1/emergency-contact/:user_id/:contact_id
 * @desc    Get specific emergency contact
 * @access  Public
 */
router.get(
  API_ROUTES.EMERGENCY_CONTACT.GET_CONTACT,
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
    param("contact_id")
      .notEmpty()
      .withMessage("Contact ID is required")
      .isLength({ min: 1, max: 50 })
      .withMessage("Contact ID must be between 1 and 50 characters"),
  ],
  handleValidationErrors,
  getEmergencyContact
);

module.exports = router;
