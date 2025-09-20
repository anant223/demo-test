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
  signIn,
  otpBasedLogin,
  verifyLoginOtp,
  requestResetPassword,
  verifyResetOtp,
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

// Sign In - Authenticate user with email/phone and password
router.post(
  "/sign-in",
  [
    commonValidations.loginType("login_type"),
    commonValidations.loginValue("login_value"),
    commonValidations.password("password", 6),
    handleValidationErrors,
  ],
  signIn
);

// OTP Based Login - Send OTP for login
router.post(
  "/otp-based-login",
  [
    commonValidations.loginVia("login_via"),
    commonValidations.loginValue("value"),
    handleValidationErrors,
  ],
  otpBasedLogin
);

// Verify Login OTP - Verify OTP for login
router.post(
  "/verify-login-otp",
  [
    commonValidations.loginVia("login_via"),
    commonValidations.loginValue("value"),
    commonValidations.otp("otp"),
    handleValidationErrors,
  ],
  verifyLoginOtp
);

// Request Reset Password - Send OTP for password reset
router.post(
  "/request-reset-password",
  [
    commonValidations.identifier("identifier"),
    commonValidations.otpChannel("otp_channel"),
    handleValidationErrors,
  ],
  requestResetPassword
);

// Verify Reset OTP and Change Password - Verify OTP and set new password
router.post(
  "/verify-reset-otp",
  [
    commonValidations.identifier("identifier"),
    commonValidations.otpChannel("otp_channel"),
    commonValidations.otp("otp"),
    commonValidations.password("new_password", 6),
    handleValidationErrors,
  ],
  verifyResetOtp
);

module.exports = router;
