const crypto = require("crypto");

/**
 * Generate a random OTP code
 * @param {number} length - Length of OTP (default: 6)
 * @returns {string} - Generated OTP code
 */
const generateOTP = (length = 6) => {
  const digits = "0123456789";
  let otp = "";

  for (let i = 0; i < length; i++) {
    otp += digits[crypto.randomInt(0, digits.length)];
  }

  return otp;
};

/**
 * Generate a unique temporary user ID
 * @returns {string} - Generated temp user ID
 */
const generateTempUserId = () => {
  const uuid = require("uuid");
  return uuid.v4().replace(/-/g, "").substring(0, 20);
};

/**
 * Send OTP via SMS (Mock implementation)
 * @param {string} phone - Phone number
 * @param {string} otp - OTP code
 * @returns {Promise<boolean>} - Success status
 */
const sendOTPViaSMS = async (phone, otp) => {
  try {
    // Mock SMS sending - replace with actual SMS service
    console.log(
      `📱 SMS sent to ${phone}: Your OTP is ${otp}. Valid for 10 minutes.`
    );

    // In production, integrate with SMS service like Twilio, AWS SNS, etc.
    // Example with Twilio:
    // const client = require('twilio')(accountSid, authToken);
    // await client.messages.create({
    //   body: `Your OTP is ${otp}. Valid for 10 minutes.`,
    //   from: process.env.TWILIO_PHONE_NUMBER,
    //   to: phone
    // });

    return true;
  } catch (error) {
    console.error("Error sending SMS:", error);
    return false;
  }
};

/**
 * Send OTP via Email (Mock implementation)
 * @param {string} email - Email address
 * @param {string} otp - OTP code
 * @returns {Promise<boolean>} - Success status
 */
const sendOTPViaEmail = async (email, otp) => {
  try {
    // Mock email sending - replace with actual email service
    console.log(
      `📧 Email sent to ${email}: Your OTP is ${otp}. Valid for 10 minutes.`
    );

    // In production, integrate with email service like SendGrid, AWS SES, etc.
    // Example with Nodemailer:
    // const nodemailer = require('nodemailer');
    // const transporter = nodemailer.createTransporter({
    //   service: 'gmail',
    //   auth: {
    //     user: process.env.EMAIL_USER,
    //     pass: process.env.EMAIL_PASS
    //   }
    // });
    //
    // await transporter.sendMail({
    //   from: process.env.EMAIL_USER,
    //   to: email,
    //   subject: 'Your OTP for DigiVahan Registration',
    //   html: `<h2>Your OTP is: ${otp}</h2><p>Valid for 10 minutes.</p>`
    // });

    return true;
  } catch (error) {
    console.error("Error sending email:", error);
    return false;
  }
};

/**
 * Send OTP via selected channel
 * @param {string} contact - Phone or email
 * @param {string} otp - OTP code
 * @param {string} channel - OTP channel (EMAIL or PHONE)
 * @returns {Promise<boolean>} - Success status
 */
const sendOTP = async (contact, otp, channel) => {
  try {
    if (channel === "PHONE") {
      return await sendOTPViaSMS(contact, otp);
    } else if (channel === "EMAIL") {
      return await sendOTPViaEmail(contact, otp);
    } else {
      throw new Error("Invalid OTP channel");
    }
  } catch (error) {
    console.error("Error sending OTP:", error);
    return false;
  }
};

/**
 * Format phone number for display
 * @param {string} phone - Phone number
 * @returns {string} - Formatted phone number
 */
const formatPhoneNumber = (phone) => {
  // Add masking for security (show only last 4 digits)
  if (phone.length > 4) {
    return "*".repeat(phone.length - 4) + phone.slice(-4);
  }
  return phone;
};

/**
 * Format email for display
 * @param {string} email - Email address
 * @returns {string} - Formatted email
 */
const formatEmail = (email) => {
  const [username, domain] = email.split("@");
  if (username.length > 2) {
    const maskedUsername =
      username[0] +
      "*".repeat(username.length - 2) +
      username[username.length - 1];
    return `${maskedUsername}@${domain}`;
  }
  return email;
};

/**
 * Format contact for display based on channel
 * @param {string} contact - Phone or email
 * @param {string} channel - OTP channel
 * @returns {string} - Formatted contact
 */
const formatContactForDisplay = (contact, channel) => {
  if (channel === "PHONE") {
    return formatPhoneNumber(contact);
  } else if (channel === "EMAIL") {
    return formatEmail(contact);
  }
  return contact;
};

module.exports = {
  generateOTP,
  generateTempUserId,
  sendOTP,
  sendOTPViaSMS,
  sendOTPViaEmail,
  formatPhoneNumber,
  formatEmail,
  formatContactForDisplay,
};
