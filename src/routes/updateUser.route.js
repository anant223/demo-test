const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");
const { handleValidationErrors } = require("../middleware/validation");
const {
  updateUser,
  getUserDetails,
} = require("../controllers/updateUserController");
const { configureMulterS3 } = require("../utils/s3Utils");
const { API_ROUTES } = require("../../constants/apiRoutes.js");

/**
 * Update User Routes
 * Handles user profile updates including basic and public details
 */

// Configure multer for file uploads
const upload = configureMulterS3({
  fileFilter: (req, file, cb) => {
    // Allow images only
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

/**
 * @route   POST /api/update_user
 * @desc    Update user details (basic or public)
 * @access  Public (Basic auth as per requirements)
 */
router.post(
  API_ROUTES.UPDATE_USER.UPDATE,
  upload.fields([
    { name: "profile_image", maxCount: 1 },
    { name: "public_image", maxCount: 1 },
  ]),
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
    body("update_details")
      .optional()
      .isIn(["basic_details", "public_details"])
      .withMessage(
        "Update details must be either 'basic_details' or 'public_details'"
      ),
    body("first_name")
      .optional()
      .isLength({ min: 2, max: 50 })
      .withMessage("First name must be between 2 and 50 characters")
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage("First name can only contain letters and spaces"),
    body("last_name")
      .optional()
      .isLength({ min: 2, max: 50 })
      .withMessage("Last name must be between 2 and 50 characters")
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage("Last name can only contain letters and spaces"),
    body("email")
      .optional()
      .isEmail()
      .withMessage("Please provide a valid email address")
      .normalizeEmail(),
    body("phone_number")
      .optional()
      .isLength({ min: 10, max: 10 })
      .withMessage("Phone number must be exactly 10 digits")
      .matches(/^[0-9]{10}$/)
      .withMessage("Phone number must contain only digits"),
    body("occupation")
      .optional()
      .isLength({ min: 1, max: 100 })
      .withMessage("Occupation must be between 1 and 100 characters")
      .trim(),
    body("nick_name")
      .optional()
      .isLength({ min: 1, max: 50 })
      .withMessage("Nick name must be between 1 and 50 characters")
      .trim(),
    body("address")
      .optional()
      .isLength({ min: 1, max: 500 })
      .withMessage("Address must be between 1 and 500 characters")
      .trim(),
    body("age")
      .optional()
      .isInt({ min: 1, max: 150 })
      .withMessage("Age must be between 1 and 150"),
    body("gender")
      .optional()
      .isIn(["male", "female", "other", ""])
      .withMessage("Gender must be one of: male, female, other, or empty"),
  ],
  handleValidationErrors,
  updateUser
);

/**
 * @route   GET /api/get_user_details/:user_id
 * @desc    Get user details
 * @access  Public
 */
router.get(
  API_ROUTES.UPDATE_USER.GET_USER_DETAILS,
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
  getUserDetails
);

module.exports = router;
