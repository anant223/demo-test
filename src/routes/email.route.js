const express = require("express");
const router = express.Router();
const {
  handleValidationErrors,
  commonValidations,
} = require("../middleware/validation.js");
const {
  sendEmail,
  getAvailableTemplates,
  getAvailableSenders,
} = require("../controllers/emailController.js");

// Send Email - Send custom HTML-styled email with attachments
router.post(
  "/send",
  [
    commonValidations.emailSender("sender"),
    commonValidations.emailRecipient("to"),
    commonValidations.emailSubject("subject"),
    commonValidations.emailBody("body"),
    commonValidations.emailSignature("signature"),
    commonValidations.emailAttachments("attachments"),
    handleValidationErrors,
  ],
  sendEmail
);

// Get Available Templates - Get list of available email templates
router.get("/templates", getAvailableTemplates);

// Get Available Senders - Get list of available sender emails
router.get("/senders", getAvailableSenders);

module.exports = router;
