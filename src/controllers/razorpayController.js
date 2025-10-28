const Razorpay = require("razorpay");
const crypto = require("crypto");
const { SUCCESS_MESSAGES, ERROR_MESSAGES } = require("../../constants");

/**
 * Razorpay Controller
 * Handles Razorpay payment integration and order management
 */

// Initialize Razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_RYVCGyR1rAa2r1",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "N0TzC1FQwi9CqS7MSbDdLWCp",
});

/**
 * Create Razorpay order
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const createOrder = async (req, res) => {
  try {
    const { amount, currency = "INR", receipt, notes = {} } = req.body;

    // Validate required fields
    if (!amount) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Validate amount
    const amountInPaise = parseInt(amount);
    if (isNaN(amountInPaise) || amountInPaise < 1) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_AMOUNT,
      });
    }

    // Generate receipt if not provided
    const orderReceipt = receipt || `order_rcptid_${Date.now()}`;

    // Prepare order options
    const options = {
      amount: amountInPaise,
      currency: currency,
      receipt: orderReceipt,
      notes: notes,
    };

    // Create order with Razorpay
    const order = await razorpay.orders.create(options);

    // Format response
    const response = {
      status: true,
      orders: {
        amount: amount,
        created_at: order.created_at,
        currency: order.currency,
        entity: order.entity,
        id: order.id,
        notes: order.notes || [],
        offer_id: order.offer_id,
        receipt: order.receipt,
        status: order.status,
      },
    };

    return res.status(200).json(response);

  } catch (error) {
    console.error("Error in createOrder:", error);
    
    // Handle Razorpay specific errors
    if (error.error) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: error.error.description || ERROR_MESSAGES.RAZORPAY_ERROR,
      });
    }

    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Verify payment signature
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const verifyPayment = async (req, res) => {
  try {
    const { order_id, payment_id, signature } = req.body;

    // Validate required fields
    if (!order_id || !payment_id || !signature) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Create signature
    const body = order_id + "|" + payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "N0TzC1FQwi9CqS7MSbDdLWCp")
      .update(body.toString())
      .digest("hex");

    // Verify signature
    const isAuthentic = expectedSignature === signature;

    if (!isAuthentic) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_SIGNATURE,
      });
    }

    // Get payment details from Razorpay
    const payment = await razorpay.payments.fetch(payment_id);

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.PAYMENT_VERIFIED,
      data: {
        payment_id: payment.id,
        order_id: payment.order_id,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        method: payment.method,
        created_at: payment.created_at,
        captured: payment.captured,
      },
    });

  } catch (error) {
    console.error("Error in verifyPayment:", error);
    
    if (error.error) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: error.error.description || ERROR_MESSAGES.PAYMENT_VERIFICATION_FAILED,
      });
    }

    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get payment details
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getPaymentDetails = async (req, res) => {
  try {
    const { payment_id } = req.params;

    if (!payment_id) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Fetch payment details from Razorpay
    const payment = await razorpay.payments.fetch(payment_id);

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.PAYMENT_DETAILS_RETRIEVED,
      data: {
        payment_id: payment.id,
        order_id: payment.order_id,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        method: payment.method,
        created_at: payment.created_at,
        captured: payment.captured,
        description: payment.description,
        notes: payment.notes,
      },
    });

  } catch (error) {
    console.error("Error in getPaymentDetails:", error);
    
    if (error.error) {
      return res.status(404).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.PAYMENT_NOT_FOUND,
      });
    }

    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get order details
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getOrderDetails = async (req, res) => {
  try {
    const { order_id } = req.params;

    if (!order_id) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Fetch order details from Razorpay
    const order = await razorpay.orders.fetch(order_id);

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.ORDER_DETAILS_RETRIEVED,
      data: {
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        status: order.status,
        receipt: order.receipt,
        created_at: order.created_at,
        notes: order.notes,
        offer_id: order.offer_id,
      },
    });

  } catch (error) {
    console.error("Error in getOrderDetails:", error);
    
    if (error.error) {
      return res.status(404).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.ORDER_NOT_FOUND,
      });
    }

    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get Razorpay keys
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getRazorpayKeys = async (req, res) => {
  try {
    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.RAZORPAY_KEYS_RETRIEVED,
      data: {
        key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_RYVCGyR1rAa2r1",
        currency: "INR",
        name: "DigiVahan",
        description: "DigiVahan Payment Gateway",
      },
    });

  } catch (error) {
    console.error("Error in getRazorpayKeys:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Create refund
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const createRefund = async (req, res) => {
  try {
    const { payment_id, amount, notes = {} } = req.body;

    // Validate required fields
    if (!payment_id) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Prepare refund options
    const options = {
      payment_id: payment_id,
      amount: amount ? parseInt(amount) : undefined, // If amount not provided, full refund
      notes: notes,
    };

    // Create refund with Razorpay
    const refund = await razorpay.payments.refund(payment_id, options);

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.PAYMENT_REFUNDED,
      data: {
        refund_id: refund.id,
        payment_id: refund.payment_id,
        amount: refund.amount,
        currency: refund.currency,
        status: refund.status,
        created_at: refund.created_at,
        notes: refund.notes,
      },
    });

  } catch (error) {
    console.error("Error in createRefund:", error);
    
    if (error.error) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: error.error.description || ERROR_MESSAGES.REFUND_FAILED,
      });
    }

    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  getPaymentDetails,
  getOrderDetails,
  getRazorpayKeys,
  createRefund,
};
