const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");
const { handleValidationErrors } = require("../middleware/validation");
const {
  createOrder,
  verifyPayment,
  getPaymentDetails,
  getOrderDetails,
  getRazorpayKeys,
  createRefund,
} = require("../controllers/razorpayController");
const { API_ROUTES } = require("../../constants/apiRoutes.js");

/**
 * Razorpay Routes
 * Handles Razorpay payment integration and order management
 */

/**
 * @route   POST /razorpay/create-order
 * @desc    Create Razorpay order
 * @access  Public (No authentication required as per requirements)
 */
router.post(
  API_ROUTES.RAZORPAY.CREATE_ORDER,
  [
    body("amount")
      .notEmpty()
      .withMessage("Amount is required")
      .isNumeric()
      .withMessage("Amount must be numeric")
      .custom((value) => {
        const amount = parseInt(value);
        if (isNaN(amount) || amount < 1) {
          throw new Error("Amount must be a positive number");
        }
        return true;
      }),
    body("currency")
      .optional()
      .isLength({ min: 3, max: 3 })
      .withMessage("Currency must be 3 characters")
      .isIn(["INR", "USD", "EUR", "GBP"])
      .withMessage("Currency must be one of: INR, USD, EUR, GBP"),
    body("receipt")
      .optional()
      .isLength({ min: 1, max: 100 })
      .withMessage("Receipt must be between 1 and 100 characters"),
    body("notes").optional().isObject().withMessage("Notes must be an object"),
  ],
  handleValidationErrors,
  createOrder
);

/**
 * @route   POST /razorpay/verify-payment
 * @desc    Verify payment signature
 * @access  Public
 */
router.post(
  API_ROUTES.RAZORPAY.VERIFY_PAYMENT,
  [
    body("order_id")
      .notEmpty()
      .withMessage("Order ID is required")
      .isLength({ min: 1, max: 100 })
      .withMessage("Order ID must be between 1 and 100 characters"),
    body("payment_id")
      .notEmpty()
      .withMessage("Payment ID is required")
      .isLength({ min: 1, max: 100 })
      .withMessage("Payment ID must be between 1 and 100 characters"),
    body("signature")
      .notEmpty()
      .withMessage("Signature is required")
      .isLength({ min: 1, max: 200 })
      .withMessage("Signature must be between 1 and 200 characters"),
  ],
  handleValidationErrors,
  verifyPayment
);

/**
 * @route   GET /razorpay/payment/:payment_id
 * @desc    Get payment details
 * @access  Public
 */
router.get(
  API_ROUTES.RAZORPAY.GET_PAYMENT,
  [
    param("payment_id")
      .notEmpty()
      .withMessage("Payment ID is required")
      .isLength({ min: 1, max: 100 })
      .withMessage("Payment ID must be between 1 and 100 characters"),
  ],
  handleValidationErrors,
  getPaymentDetails
);

/**
 * @route   GET /razorpay/order/:order_id
 * @desc    Get order details
 * @access  Public
 */
router.get(
  API_ROUTES.RAZORPAY.GET_ORDER,
  [
    param("order_id")
      .notEmpty()
      .withMessage("Order ID is required")
      .isLength({ min: 1, max: 100 })
      .withMessage("Order ID must be between 1 and 100 characters"),
  ],
  handleValidationErrors,
  getOrderDetails
);

/**
 * @route   GET /razorpay/keys
 * @desc    Get Razorpay keys
 * @access  Public
 */
router.get(API_ROUTES.RAZORPAY.GET_KEYS, getRazorpayKeys);

/**
 * @route   POST /razorpay/refund
 * @desc    Create refund
 * @access  Public
 */
router.post(
  API_ROUTES.RAZORPAY.REFUND,
  [
    body("payment_id")
      .notEmpty()
      .withMessage("Payment ID is required")
      .isLength({ min: 1, max: 100 })
      .withMessage("Payment ID must be between 1 and 100 characters"),
    body("amount")
      .optional()
      .isNumeric()
      .withMessage("Amount must be numeric")
      .custom((value) => {
        if (value && (isNaN(parseInt(value)) || parseInt(value) < 1)) {
          throw new Error("Amount must be a positive number");
        }
        return true;
      }),
    body("notes").optional().isObject().withMessage("Notes must be an object"),
  ],
  handleValidationErrors,
  createRefund
);

module.exports = router;
