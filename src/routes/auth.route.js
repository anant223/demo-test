const express = require("express");
const router = express.Router();
const {
  handleValidationErrors,
  commonValidations,
} = require("../middleware/validation.js");
const {
  registerInit,
  verifyOtp,
  resendOtp,
} = require("../controllers/authController.js");

// User Registration Init - Step 1: Collect user details and send OTP
router.post(
  "/register/init",
  [
    commonValidations.firstName("first_name"),
    commonValidations.lastName("last_name"),
    commonValidations.email("email"),
    commonValidations.phone("phone"),
    commonValidations.password("password", 8),
    commonValidations.otpChannel("otp_channel"),
    handleValidationErrors,
  ],
  registerInit
);

// User Registration OTP Verification - Step 2: Verify OTP and create account
router.post(
  "/register/verify-otp",
  [
    commonValidations.tempUserId("temp_user_id"),
    commonValidations.otp("otp"),
    handleValidationErrors,
  ],
  verifyOtp
);

// Resend OTP
router.post(
  "/register/resend-otp",
  [commonValidations.tempUserId("temp_user_id"), handleValidationErrors],
  resendOtp
);

module.exports = router;
