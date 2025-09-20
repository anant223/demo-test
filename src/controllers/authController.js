const User = require("../models/User");
const TempUser = require("../models/TempUser");
const OTP = require("../models/OTP");
const {
  generateOTP,
  generateTempUserId,
  sendOTP,
  formatContactForDisplay,
} = require("../utils/otpUtils");

/**
 * Register Init - Step 1: Collect user details and send OTP
 * POST /api/auth/register/init
 */
const registerInit = async (req, res) => {
  try {
    const { first_name, last_name, email, phone, password, otp_channel } =
      req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        { "basic_details.email": email },
        { "basic_details.phone_number": phone },
      ],
    });

    if (existingUser) {
      return res.status(400).json({
        status: false,
        message: "User already exists with this email or phone number",
      });
    }

    // Check if contact has reached daily OTP limit
    const contact = otp_channel === "PHONE" ? phone : email;
    const hasReachedLimit = await OTP.hasReachedDailyLimit(contact);

    if (hasReachedLimit) {
      return res.status(429).json({
        status: false,
        message: "OTP limit reached for today. Try again tomorrow.",
      });
    }

    // Generate OTP and temp user ID
    const otpCode = generateOTP(6);
    const tempUserId = generateTempUserId();

    // Create or update OTP record
    await OTP.createOrUpdateOtp(contact, otpCode, otp_channel);

    // Create temp user record
    const tempUser = new TempUser({
      temp_user_id: tempUserId,
      first_name,
      last_name,
      email,
      phone,
      password, // Will be hashed when saved
      otp_channel,
      otp_code: otpCode,
      otp_expires_at: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    });

    await tempUser.save();

    // Send OTP via selected channel
    const otpSent = await sendOTP(contact, otpCode, otp_channel);

    if (!otpSent) {
      // If OTP sending fails, clean up temp user
      await TempUser.findByIdAndDelete(tempUser._id);
      return res.status(500).json({
        status: false,
        message: "Failed to send OTP. Please try again.",
      });
    }

    // Get today's attempt count
    const otpRecord = await OTP.getTodayAttempts(contact);
    const attemptsToday = otpRecord ? otpRecord.attempts_today : 1;

    // Calculate expiry time (10 minutes from now)
    const validUntil = new Date(Date.now() + 10 * 60 * 1000);

    res.status(200).json({
      status: true,
      message: `OTP sent via ${otp_channel.toLowerCase()}.`,
      valid_until: validUntil.toISOString(),
      attempts_today: attemptsToday,
      otp_verify_endpoint: "/api/auth/register/verify-otp",
      temp_user_id: tempUserId,
    });
  } catch (error) {
    console.error("Register init error:", error);
    res.status(500).json({
      status: false,
      message: "Internal server error",
    });
  }
};

/**
 * Verify OTP - Step 2: Verify OTP and create user account
 * POST /api/auth/register/verify-otp
 */
const verifyOtp = async (req, res) => {
  try {
    const { temp_user_id, otp } = req.body;

    // Find temp user
    const tempUser = await TempUser.findByTempId(temp_user_id);

    if (!tempUser) {
      return res.status(400).json({
        status: false,
        message: "Invalid or expired temporary user ID",
      });
    }

    // Verify OTP
    const otpResult = tempUser.verifyOtp(otp);

    if (!otpResult.success) {
      return res.status(400).json({
        status: false,
        message: otpResult.message,
      });
    }

    // Save temp user with verification status
    await tempUser.save();

    // Create permanent user account
    const newUser = new User({
      basic_details: {
        first_name: tempUser.first_name,
        last_name: tempUser.last_name,
        email: tempUser.email,
        phone_number: tempUser.phone,
        password: tempUser.password,
        phone_number_verified: tempUser.otp_channel === "PHONE",
        is_phone_number_primary: tempUser.otp_channel === "PHONE",
        is_email_verified: tempUser.otp_channel === "EMAIL",
        is_email_primary: tempUser.otp_channel === "EMAIL",
        profile_completion_percent: 20, // Basic info completed
      },
      public_details: {
        nick_name: "",
        address: "",
        age: 0,
        gender: "",
      },
      old_passwords: {
        previous_password1: "",
        previous_password2: "",
        previous_password3: "",
        previous_password4: "",
      },
      live_tracking: {
        is_tracking_on: false,
      },
      notifications: [],
      my_orders: [],
      address_book: [],
      chat_box: [],
      emergency_contacts: [],
      garage: {
        security_code: "",
        vehicles: [],
      },
      is_active: true,
    });

    await newUser.save();

    // Generate JWT token
    const token = newUser.generateAuthToken();

    // Clean up temp user
    await TempUser.findByIdAndDelete(tempUser._id);

    // Prepare user response (without sensitive data)
    const userResponse = {
      basic_details: {
        profile_pic_url: newUser.basic_details.profile_pic_url,
        first_name: newUser.basic_details.first_name,
        last_name: newUser.basic_details.last_name,
        phone_number: newUser.basic_details.phone_number,
        phone_number_verified: newUser.basic_details.phone_number_verified,
        is_phone_number_primary: newUser.basic_details.is_phone_number_primary,
        email: newUser.basic_details.email,
        is_email_verified: newUser.basic_details.is_email_verified,
        is_email_primary: newUser.basic_details.is_email_primary,
        password: "", // Never send password
        occupation: newUser.basic_details.occupation,
        profile_completion_percent:
          newUser.basic_details.profile_completion_percent,
      },
      public_details: newUser.public_details,
      old_passwords: newUser.old_passwords,
      live_tracking: newUser.live_tracking,
      notifications: newUser.notifications,
      my_orders: newUser.my_orders,
      address_book: newUser.address_book,
      chat_box: newUser.chat_box,
      emergency_contacts: newUser.emergency_contacts,
      garage: newUser.garage,
    };

    res.status(200).json({
      status: true,
      message: "OTP verified. Account created successfully.",
      user: userResponse,
      token: token,
    });
  } catch (error) {
    console.error("Verify OTP error:", error);
    res.status(500).json({
      status: false,
      message: "Internal server error",
    });
  }
};

/**
 * Resend OTP
 * POST /api/auth/register/resend-otp
 */
const resendOtp = async (req, res) => {
  try {
    const { temp_user_id } = req.body;

    // Find temp user
    const tempUser = await TempUser.findByTempId(temp_user_id);

    if (!tempUser) {
      return res.status(400).json({
        status: false,
        message: "Invalid or expired temporary user ID",
      });
    }

    // Check if max attempts reached
    if (tempUser.hasReachedMaxAttempts()) {
      return res.status(429).json({
        status: false,
        message: "Maximum OTP attempts reached. Please try again later.",
      });
    }

    // Check if OTP is expired
    if (tempUser.isOtpExpired()) {
      return res.status(400).json({
        status: false,
        message: "OTP has expired. Please start registration again.",
      });
    }

    // Check daily limit
    const contact =
      tempUser.otp_channel === "PHONE" ? tempUser.phone : tempUser.email;
    const hasReachedLimit = await OTP.hasReachedDailyLimit(contact);

    if (hasReachedLimit) {
      return res.status(429).json({
        status: false,
        message: "OTP limit reached for today. Try again tomorrow.",
      });
    }

    // Generate new OTP
    const newOtpCode = generateOTP(6);

    // Update temp user with new OTP
    tempUser.otp_code = newOtpCode;
    tempUser.otp_expires_at = new Date(Date.now() + 10 * 60 * 1000);
    await tempUser.save();

    // Update OTP record
    await OTP.createOrUpdateOtp(contact, newOtpCode, tempUser.otp_channel);

    // Send new OTP
    const otpSent = await sendOTP(contact, newOtpCode, tempUser.otp_channel);

    if (!otpSent) {
      return res.status(500).json({
        status: false,
        message: "Failed to send OTP. Please try again.",
      });
    }

    // Get today's attempt count
    const otpRecord = await OTP.getTodayAttempts(contact);
    const attemptsToday = otpRecord ? otpRecord.attempts_today : 1;

    // Calculate expiry time
    const validUntil = new Date(Date.now() + 10 * 60 * 1000);

    res.status(200).json({
      status: true,
      message: `OTP resent via ${tempUser.otp_channel.toLowerCase()}.`,
      valid_until: validUntil.toISOString(),
      attempts_today: attemptsToday,
      otp_verify_endpoint: "/api/auth/register/verify-otp",
    });
  } catch (error) {
    console.error("Resend OTP error:", error);
    res.status(500).json({
      status: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  registerInit,
  verifyOtp,
  resendOtp,
};
