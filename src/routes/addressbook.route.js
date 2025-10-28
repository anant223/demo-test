const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");
const { handleValidationErrors } = require("../middleware/validation");
const {
  manageAddressBook,
  getAddressBook,
  getAddress,
} = require("../controllers/addressbookController");
const { API_ROUTES } = require("../../constants/apiRoutes.js");

/**
 * Addressbook Routes
 * Handles CRUD operations for user address book
 */

/**
 * @route   POST /api/v1/user-address
 * @desc    Manage user address book (add, edit, delete)
 * @access  Public (No authentication required as per requirements)
 */
router.post(
  API_ROUTES.ADDRESSBOOK.MANAGE,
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
    body("address_id")
      .optional()
      .isLength({ min: 1, max: 50 })
      .withMessage("Address ID must be between 1 and 50 characters")
      .custom((value, { req }) => {
        // Address ID is required for edit and delete operations
        if (["edit", "delete"].includes(req.body.hit_type) && !value) {
          throw new Error(
            "Address ID is required for edit and delete operations"
          );
        }
        return true;
      }),
    body("name")
      .optional()
      .isLength({ min: 1, max: 100 })
      .withMessage("Name must be between 1 and 100 characters")
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage("Name can only contain letters and spaces")
      .custom((value, { req }) => {
        // Name is required for add operation
        if (req.body.hit_type === "add" && (!value || value.trim() === "")) {
          throw new Error("Name is required for add operation");
        }
        return true;
      }),
    body("contact_no")
      .optional()
      .isLength({ min: 10, max: 15 })
      .withMessage("Contact number must be between 10 and 15 characters")
      .matches(/^[0-9\s\-\(\)]+$/)
      .withMessage(
        "Contact number must contain only digits, spaces, hyphens, and parentheses"
      )
      .custom((value, { req }) => {
        // Contact number is required for add operation
        if (
          req.body.hit_type === "add" &&
          (!value || value.toString().trim() === "")
        ) {
          throw new Error("Contact number is required for add operation");
        }
        return true;
      }),
    body("house_no_building")
      .optional()
      .isLength({ min: 1, max: 200 })
      .withMessage("House number/building must be between 1 and 200 characters")
      .custom((value, { req }) => {
        // House number/building is required for add operation
        if (req.body.hit_type === "add" && (!value || value.trim() === "")) {
          throw new Error(
            "House number/building is required for add operation"
          );
        }
        return true;
      }),
    body("street_name")
      .optional()
      .isLength({ min: 1, max: 200 })
      .withMessage("Street name must be between 1 and 200 characters")
      .custom((value, { req }) => {
        // Street name is required for add operation
        if (req.body.hit_type === "add" && (!value || value.trim() === "")) {
          throw new Error("Street name is required for add operation");
        }
        return true;
      }),
    body("area")
      .optional()
      .isLength({ min: 1, max: 100 })
      .withMessage("Area must be between 1 and 100 characters")
      .custom((value, { req }) => {
        // Area is required for add operation
        if (req.body.hit_type === "add" && (!value || value.trim() === "")) {
          throw new Error("Area is required for add operation");
        }
        return true;
      }),
    body("city")
      .optional()
      .isLength({ min: 1, max: 100 })
      .withMessage("City must be between 1 and 100 characters")
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage("City can only contain letters and spaces")
      .custom((value, { req }) => {
        // City is required for add operation
        if (req.body.hit_type === "add" && (!value || value.trim() === "")) {
          throw new Error("City is required for add operation");
        }
        return true;
      }),
    body("state")
      .optional()
      .isLength({ min: 1, max: 100 })
      .withMessage("State must be between 1 and 100 characters")
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage("State can only contain letters and spaces")
      .custom((value, { req }) => {
        // State is required for add operation
        if (req.body.hit_type === "add" && (!value || value.trim() === "")) {
          throw new Error("State is required for add operation");
        }
        return true;
      }),
    body("pincode")
      .optional()
      .isLength({ min: 6, max: 6 })
      .withMessage("Pincode must be exactly 6 digits")
      .matches(/^[0-9]{6}$/)
      .withMessage("Pincode must contain only 6 digits")
      .custom((value, { req }) => {
        // Pincode is required for add operation
        if (
          req.body.hit_type === "add" &&
          (!value || value.toString().trim() === "")
        ) {
          throw new Error("Pincode is required for add operation");
        }
        return true;
      }),
    body("default_status")
      .optional()
      .custom((value) => {
        if (
          value !== undefined &&
          value !== null &&
          value !== "" &&
          value !== "true" &&
          value !== "false" &&
          value !== true &&
          value !== false
        ) {
          throw new Error("Default status must be true or false");
        }
        return true;
      }),
  ],
  handleValidationErrors,
  manageAddressBook
);

/**
 * @route   GET /api/v1/user-address/:user_id
 * @desc    Get all addresses for a user
 * @access  Public
 */
router.get(
  API_ROUTES.ADDRESSBOOK.GET_ADDRESSES,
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
  getAddressBook
);

/**
 * @route   GET /api/v1/user-address/:user_id/:address_id
 * @desc    Get specific address
 * @access  Public
 */
router.get(
  API_ROUTES.ADDRESSBOOK.GET_ADDRESS,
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
    param("address_id")
      .notEmpty()
      .withMessage("Address ID is required")
      .isLength({ min: 1, max: 50 })
      .withMessage("Address ID must be between 1 and 50 characters"),
  ],
  handleValidationErrors,
  getAddress
);

module.exports = router;
