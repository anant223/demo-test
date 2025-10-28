const express = require("express");
const router = express.Router();
const {
  createOrder,
  getUserOrders,
  getOrderDetails,
  cancelOrder,
} = require("../controllers/orderController.js");
const {
  handleValidationErrors,
  commonValidations,
} = require("../middleware/validation.js");
const { body } = require("express-validator");
const { VALIDATION_MESSAGES, API_ROUTES } = require("../../constants");

/**
 * Order item validation
 */
const validateOrderItem = () => {
  return body("order_items")
    .isArray({ min: 1 })
    .withMessage("At least one order item is required")
    .custom((items) => {
      for (const item of items) {
        if (!item.name || typeof item.name !== "string") {
          throw new Error("Each order item must have a valid name");
        }
        if (!item.sku || typeof item.sku !== "string") {
          throw new Error("Each order item must have a valid SKU");
        }
        if (!item.units || typeof item.units !== "number" || item.units < 1) {
          throw new Error("Each order item must have at least 1 unit");
        }
        if (
          !item.selling_price ||
          typeof item.selling_price !== "number" ||
          item.selling_price < 0
        ) {
          throw new Error("Each order item must have a valid selling price");
        }
      }
      return true;
    });
};

/**
 * Create Order - Create a new order and sync with ShipRocket
 * POST /api/orders
 */
router.post(
  API_ROUTES.ORDER.CREATE_ORDER,
  [
    body("user_id")
      .notEmpty()
      .withMessage("User ID is required")
      .isString()
      .withMessage("User ID must be a string")
      .trim(),
    body("transaction_id").optional().isString().trim(),
    body("vehicle_id").optional().isString().trim(),
    body("order_for").optional().isString().trim(),
    body("pickup_location").optional().isString().trim(),
    body("billing_customer_name").optional().isString().trim(),
    body("billing_last_name").optional().isString().trim(),
    body("billing_address").optional().isString().trim(),
    body("billing_city").optional().isString().trim(),
    body("billing_pincode").optional().isString().trim(),
    body("billing_state").optional().isString().trim(),
    body("billing_country").optional().isString().trim(),
    body("billing_email").optional().isEmail().trim(),
    body("billing_phone").optional().isString().trim(),
    body("shipping_is_billing")
      .optional()
      .isBoolean()
      .withMessage("shipping_is_billing must be a boolean"),
    body("shipping_customer_name").optional().isString().trim(),
    body("shipping_last_name").optional().isString().trim(),
    body("shipping_address").optional().isString().trim(),
    body("shipping_city").optional().isString().trim(),
    body("shipping_pincode").optional().isString().trim(),
    body("shipping_state").optional().isString().trim(),
    body("shipping_country").optional().isString().trim(),
    body("shipping_email").optional().isEmail().trim(),
    body("shipping_phone").optional().isString().trim(),
    validateOrderItem(),
    body("payment_method").optional().isString().trim(),
    body("sub_total")
      .optional()
      .isNumeric()
      .withMessage("Sub total must be a number")
      .custom((value) => {
        if (value < 0) {
          throw new Error("Sub total cannot be negative");
        }
        return true;
      }),
    body("length").optional().isNumeric().isFloat({ min: 0 }),
    body("breadth").optional().isNumeric().isFloat({ min: 0 }),
    body("height").optional().isNumeric().isFloat({ min: 0 }),
    body("weight").optional().isNumeric().isFloat({ min: 0 }),
    handleValidationErrors,
  ],
  createOrder
);

/**
 * Get User Orders - Get all orders for a specific user
 * POST /api/orders-user-list
 */
router.post(
  API_ROUTES.ORDER.USER_ORDERS,
  [
    body("user_id")
      .notEmpty()
      .withMessage("User ID is required")
      .isString()
      .withMessage("User ID must be a string")
      .trim(),
    body("order_id").optional().isString().trim(),
    handleValidationErrors,
  ],
  getUserOrders
);

/**
 * Get Order Details - Get order details by order_id
 * GET /api/orders/:order_id
 */
router.get(
  API_ROUTES.ORDER.ORDER_DETAILS,
  [commonValidations.required("order_id", "Order ID"), handleValidationErrors],
  getOrderDetails
);

/**
 * Cancel Order - Cancel an existing order
 * POST /api/orders/cancel
 */
router.post(
  API_ROUTES.ORDER.CANCEL_ORDER,
  [
    body("user_id")
      .notEmpty()
      .withMessage("User ID is required")
      .isString()
      .withMessage("User ID must be a string")
      .trim(),
    body("order_id")
      .notEmpty()
      .withMessage("Order ID is required")
      .isString()
      .withMessage("Order ID must be a string")
      .trim(),
    body("reason").optional().isString().trim(),
    handleValidationErrors,
  ],
  cancelOrder
);

module.exports = router;
