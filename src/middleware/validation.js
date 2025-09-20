const { validationResult } = require("express-validator");

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
        value: error.value,
      })),
    });
  }

  next();
};

// Common validation rules
const commonValidations = {
  // Email validation
  email: (field = "email") => {
    const { body } = require("express-validator");
    return body(field)
      .isEmail()
      .withMessage("Please provide a valid email address")
      .normalizeEmail();
  },

  // Password validation
  password: (field = "password", minLength = 6) => {
    const { body } = require("express-validator");
    return body(field)
      .isLength({ min: minLength })
      .withMessage(`Password must be at least ${minLength} characters long`)
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage(
        "Password must contain at least one uppercase letter, one lowercase letter, and one number"
      );
  },

  // Name validation
  name: (field = "name") => {
    const { body } = require("express-validator");
    return body(field)
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("Name must be between 2 and 50 characters")
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage("Name can only contain letters and spaces");
  },

  // Phone number validation
  phone: (field = "phone") => {
    const { body } = require("express-validator");
    return body(field)
      .isMobilePhone()
      .withMessage("Please provide a valid phone number");
  },

  // Required field validation
  required: (field, fieldName) => {
    const { body } = require("express-validator");
    return body(field)
      .notEmpty()
      .withMessage(`${fieldName} is required`)
      .trim();
  },

  // Optional string validation
  optionalString: (field, maxLength = 255) => {
    const { body } = require("express-validator");
    return body(field)
      .optional()
      .isLength({ max: maxLength })
      .withMessage(`${field} must not exceed ${maxLength} characters`)
      .trim();
  },

  // Number validation
  number: (field, min = null, max = null) => {
    const { body } = require("express-validator");
    let validation = body(field)
      .isNumeric()
      .withMessage(`${field} must be a valid number`);

    if (min !== null) {
      validation = validation
        .isFloat({ min })
        .withMessage(`${field} must be at least ${min}`);
    }

    if (max !== null) {
      validation = validation
        .isFloat({ max })
        .withMessage(`${field} must not exceed ${max}`);
    }

    return validation;
  },

  // Boolean validation
  boolean: (field) => {
    const { body } = require("express-validator");
    return body(field)
      .isBoolean()
      .withMessage(`${field} must be a boolean value`);
  },

  // OTP validation
  otp: (field = "otp") => {
    const { body } = require("express-validator");
    return body(field)
      .isLength({ min: 4, max: 8 })
      .withMessage("OTP must be between 4 and 8 characters")
      .isNumeric()
      .withMessage("OTP must contain only numbers");
  },

  // First name validation
  firstName: (field = "first_name") => {
    const { body } = require("express-validator");
    return body(field)
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("First name must be between 2 and 50 characters")
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage("First name can only contain letters and spaces");
  },

  // Last name validation
  lastName: (field = "last_name") => {
    const { body } = require("express-validator");
    return body(field)
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("Last name must be between 2 and 50 characters")
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage("Last name can only contain letters and spaces");
  },

  // OTP channel validation
  otpChannel: (field = "otp_channel") => {
    const { body } = require("express-validator");
    return body(field)
      .isIn(["EMAIL", "PHONE", "email", "phone"])
      .withMessage("OTP channel must be either 'email' or 'phone'")
      .customSanitizer((value) => {
        // Convert to uppercase for consistency
        return value ? value.toUpperCase() : value;
      });
  },

  // Temp user ID validation
  tempUserId: (field = "temp_user_id") => {
    const { body } = require("express-validator");
    return body(field)
      .notEmpty()
      .withMessage("Temp user ID is required")
      .isLength({ min: 10, max: 50 })
      .withMessage("Temp user ID must be between 10 and 50 characters");
  },

  // Login type validation
  loginType: (field = "login_type") => {
    const { body } = require("express-validator");
    return body(field)
      .isIn(["email", "phone"])
      .withMessage("Login type must be either 'email' or 'phone'");
  },

  // Login via validation
  loginVia: (field = "login_via") => {
    const { body } = require("express-validator");
    return body(field)
      .isIn(["email", "phone"])
      .withMessage("Login via must be either 'email' or 'phone'");
  },

  // Login value validation (email or phone)
  loginValue: (field = "login_value") => {
    const { body } = require("express-validator");
    return body(field)
      .notEmpty()
      .withMessage("Login value is required")
      .custom((value, { req }) => {
        // Check if it's an email or phone based on the request body
        const loginType = req.body.login_type || req.body.login_via;

        if (loginType === "email") {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) {
            throw new Error("Please provide a valid email address");
          }
        } else if (loginType === "phone") {
          const phoneRegex = /^[0-9]{10}$/;
          if (!phoneRegex.test(value)) {
            throw new Error("Please provide a valid 10-digit phone number");
          }
        }

        return true;
      });
  },

  // Identifier validation (email or phone)
  identifier: (field = "identifier") => {
    const { body } = require("express-validator");
    return body(field)
      .notEmpty()
      .withMessage("Identifier is required")
      .custom((value, { req }) => {
        // Check if it's an email or phone based on the request body
        const otpChannel = req.body.otp_channel;

        if (otpChannel === "email") {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) {
            throw new Error("Please provide a valid email address");
          }
        } else if (otpChannel === "phone") {
          const phoneRegex = /^[0-9]{10}$/;
          if (!phoneRegex.test(value)) {
            throw new Error("Please provide a valid 10-digit phone number");
          }
        }

        return true;
      });
  },
};

module.exports = {
  handleValidationErrors,
  commonValidations,
};
