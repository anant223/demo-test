const Order = require("../models/Order");
const User = require("../models/User");
const axios = require("axios");
const { ERROR_MESSAGES, SUCCESS_MESSAGES } = require("../../constants");

/**
 * ShipRocket API configuration
 */
const SHIPROCKET_CONFIG = {
  baseUrl:
    process.env.SHIPROCKET_BASE_URL ||
    "https://apiv2.shiprocket.in/v1/external",
  email: process.env.SHIPROCKET_EMAIL,
  password: process.env.SHIPROCKET_PASSWORD,
  token: null,
  tokenExpiry: null,
};

/**
 * Get ShipRocket authentication token
 */
const getShipRocketToken = async () => {
  try {
    // Check if we have a valid token
    if (
      SHIPROCKET_CONFIG.token &&
      SHIPROCKET_CONFIG.tokenExpiry &&
      Date.now() < SHIPROCKET_CONFIG.tokenExpiry
    ) {
      return SHIPROCKET_CONFIG.token;
    }

    const response = await axios.post(
      `${SHIPROCKET_CONFIG.baseUrl}/auth/login`,
      {
        email: SHIPROCKET_CONFIG.email,
        password: SHIPROCKET_CONFIG.password,
      }
    );

    if (response.data && response.data.token) {
      SHIPROCKET_CONFIG.token = response.data.token;
      // Set token to expire 23 hours from now (expires in 24 hours)
      SHIPROCKET_CONFIG.tokenExpiry = Date.now() + 23 * 60 * 60 * 1000;
      return response.data.token;
    }

    throw new Error("Failed to get ShipRocket token");
  } catch (error) {
    console.error("Error getting ShipRocket token:", error.message);
    throw new Error("Failed to authenticate with ShipRocket");
  }
};

/**
 * Create order in ShipRocket
 */
const createShipRocketOrder = async (orderData) => {
  try {
    const token = await getShipRocketToken();

    // Prepare shipment data for ShipRocket
    const shipmentData = {
      order_id: orderData.order_id,
      order_date: new Date().toISOString(),
      pickup_location: orderData.pickup_location || "Primary",
      billing_customer_name: orderData.billing_customer_name,
      billing_last_name: orderData.billing_last_name,
      billing_address: orderData.billing_address,
      billing_city: orderData.billing_city,
      billing_pincode: orderData.billing_pincode,
      billing_state: orderData.billing_state,
      billing_country: orderData.billing_country || "India",
      billing_email: orderData.billing_email,
      billing_phone: orderData.billing_phone,
      shipping_is_billing: orderData.shipping_is_billing,
      shipping_customer_name:
        orderData.shipping_customer_name || orderData.billing_customer_name,
      shipping_last_name:
        orderData.shipping_last_name || orderData.billing_last_name,
      shipping_address: orderData.shipping_address || orderData.billing_address,
      shipping_city: orderData.shipping_city || orderData.billing_city,
      shipping_pincode: orderData.shipping_pincode || orderData.billing_pincode,
      shipping_country: orderData.shipping_country || "India",
      shipping_state: orderData.shipping_state || orderData.billing_state,
      shipping_email: orderData.shipping_email || orderData.billing_email,
      shipping_phone: orderData.shipping_phone || orderData.billing_phone,
      order_items: orderData.order_items.map((item) => ({
        name: item.name,
        sku: item.sku,
        units: item.units,
        selling_price: item.selling_price,
        discount: item.discount || 0,
        tax: item.tax || 0,
      })),
      payment_method: orderData.payment_method,
      sub_total: orderData.sub_total,
      length: orderData.length,
      breadth: orderData.breadth,
      height: orderData.height,
      weight: orderData.weight,
    };

    const response = await axios.post(
      `${SHIPROCKET_CONFIG.baseUrl}/orders/create/adhoc`,
      shipmentData,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        timeout: 30000, // 30 second timeout
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      "Error creating ShipRocket order:",
      error.response?.data || error.message
    );
    throw error;
  }
};

/**
 * Create Order - Create a new order and sync with ShipRocket
 * POST /api/orders
 */
const createOrder = async (req, res) => {
  try {
    const {
      user_id,
      transaction_id,
      vehicle_id,
      order_for,
      pickup_location,
      billing_customer_name,
      billing_last_name,
      billing_address,
      billing_city,
      billing_pincode,
      billing_state,
      billing_country,
      billing_email,
      billing_phone,
      shipping_is_billing,
      shipping_customer_name,
      shipping_last_name,
      shipping_address,
      shipping_city,
      shipping_pincode,
      shipping_state,
      shipping_country,
      shipping_email,
      shipping_phone,
      order_items,
      payment_method,
      sub_total,
      length,
      breadth,
      height,
      weight,
    } = req.body;

    // Validate user_id
    if (!user_id || typeof user_id !== "string" || user_id.trim() === "") {
      return res.status(400).json({
        status: false,
        error_type: "id",
        message: "Invalid user id",
      });
    }

    // Validate order_items
    if (
      !order_items ||
      !Array.isArray(order_items) ||
      order_items.length === 0
    ) {
      return res.status(400).json({
        status: false,
        error_type: "order",
        message: "Order items are required",
      });
    }

    // Validate shipping data if shipping_is_billing is false
    if (!shipping_is_billing) {
      if (
        !shipping_address ||
        !shipping_city ||
        !shipping_pincode ||
        !shipping_state
      ) {
        return res.status(400).json({
          status: false,
          error_type: "order",
          message:
            "Shipping address details are required when shipping_is_billing is false",
        });
      }
    }

    // Generate unique order_id
    const order_id = await Order.generateOrderId();

    // Prepare order data
    const orderData = {
      user_id: user_id.trim(),
      order_id,
      transaction_id: transaction_id || "",
      vehicle_id: vehicle_id || "",
      order_for: order_for || "",
      pickup_location: pickup_location || "",
      billing_customer_name: billing_customer_name || "",
      billing_last_name: billing_last_name || "",
      billing_address: billing_address || "",
      billing_city: billing_city || "",
      billing_pincode: billing_pincode || "",
      billing_state: billing_state || "",
      billing_country: billing_country || "India",
      billing_email: billing_email || "",
      billing_phone: billing_phone || "",
      shipping_is_billing: shipping_is_billing || false,
      shipping_customer_name: shipping_is_billing
        ? billing_customer_name
        : shipping_customer_name,
      shipping_last_name: shipping_is_billing
        ? billing_last_name
        : shipping_last_name,
      shipping_address: shipping_is_billing
        ? billing_address
        : shipping_address,
      shipping_city: shipping_is_billing ? billing_city : shipping_city,
      shipping_pincode: shipping_is_billing
        ? billing_pincode
        : shipping_pincode,
      shipping_state: shipping_is_billing ? billing_state : shipping_state,
      shipping_country: shipping_is_billing
        ? billing_country || "India"
        : shipping_country || "India",
      shipping_email: shipping_is_billing ? billing_email : shipping_email,
      shipping_phone: shipping_is_billing ? billing_phone : shipping_phone,
      order_items,
      payment_method: payment_method || "",
      sub_total: sub_total || 0,
      length: length || 0,
      breadth: breadth || 0,
      height: height || 0,
      weight: weight || 0,
      order_date: new Date(),
    };

    // Create order in database first
    const newOrder = new Order(orderData);
    await newOrder.save();

    // Try to create order in ShipRocket
    let shiprocketResponse = null;
    try {
      shiprocketResponse = await createShipRocketOrder(orderData);

      // Update order with ShipRocket response
      newOrder.shiprocket_order_id = shiprocketResponse.order_id || "";
      newOrder.shiprocket_shipment_id = shiprocketResponse.shipment_id || "";
      newOrder.shiprocket_awb = shiprocketResponse.awb_code || "";
      newOrder.shiprocket_status = "confirmed";
      newOrder.shiprocket_response = shiprocketResponse;
      newOrder.delivery_status = "processing";
      await newOrder.save();
    } catch (shiprocketError) {
      console.error("ShipRocket order creation failed:", shiprocketError);
      // Order is saved in database but ShipRocket creation failed
      newOrder.shiprocket_status = "failed";
      newOrder.shiprocket_response = {
        error: shiprocketError.message || "ShipRocket order creation failed",
      };
      await newOrder.save();

      // Still return success as order is created in database
      return res.status(200).json({
        status: true,
        message: "Orders created successfully",
        order_id: order_id,
        shiprocket_sync: false,
        warning: "Order created in database but ShipRocket sync failed",
      });
    }

    res.status(200).json({
      status: true,
      message: "Orders created successfully",
      order_id: order_id,
      shiprocket_order_id: shiprocketResponse?.order_id,
    });
  } catch (error) {
    console.error("Create order error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue.",
    });
  }
};

/**
 * Get User Orders - Get all orders for a specific user
 * POST /api/orders-user-list
 */
const getUserOrders = async (req, res) => {
  try {
    const { user_id, order_id } = req.body;

    // Validate user_id
    if (!user_id || typeof user_id !== "string" || user_id.trim() === "") {
      return res.status(400).json({
        status: false,
        error_type: "userId",
        message: "Invalid user id",
      });
    }

    // If order_id is provided, get specific order
    if (order_id) {
      const order = await Order.getUserOrderById(user_id, order_id);

      if (!order) {
        return res.status(404).json({
          status: false,
          error_type: "order",
          message: "Invalid order id",
        });
      }

      // Convert single order to array format as per requirements
      return res.status(200).json({
        status: true,
        message: "Orders fetched successfully",
        data: [order],
      });
    }

    // Get all orders for user
    const result = await Order.getUserOrders(user_id, { limit: 1000, skip: 0 });

    // Check if no orders found
    if (!result.orders || result.orders.length === 0) {
      return res.status(404).json({
        status: false,
        error_type: "order",
        message: "You have not placed any order yet",
      });
    }

    // Return orders in array format
    res.status(200).json({
      status: true,
      message: "Orders fetched successfully",
      data: result.orders,
    });
  } catch (error) {
    console.error("Get user orders error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue.",
    });
  }
};

/**
 * Get Order Details - Get order details by order_id
 * GET /api/orders/:order_id
 */
const getOrderDetails = async (req, res) => {
  try {
    const { order_id } = req.params;

    const order = await Order.getOrderById(order_id);

    if (!order) {
      return res.status(404).json({
        status: false,
        error_type: "order",
        message: "Invalid order id",
      });
    }

    res.status(200).json({
      status: true,
      message: "Order details retrieved successfully",
      order: order,
    });
  } catch (error) {
    console.error("Get order details error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue.",
    });
  }
};

/**
 * Cancel Order - Cancel an existing order
 * POST /api/orders/cancel
 */
const cancelOrder = async (req, res) => {
  try {
    const { user_id, order_id, reason } = req.body;

    // Validate parameters
    if (!user_id || typeof user_id !== "string") {
      return res.status(400).json({
        status: false,
        error_type: "id",
        message: "Invalid user id",
      });
    }

    if (!order_id || typeof order_id !== "string") {
      return res.status(400).json({
        status: false,
        error_type: "order",
        message: "Invalid order id",
      });
    }

    // Find order
    const order = await Order.getUserOrderById(user_id, order_id);

    if (!order) {
      return res.status(404).json({
        status: false,
        error_type: "order",
        message: "Invalid order id",
      });
    }

    // Check if order can be cancelled
    if (order.delivery_status === "delivered") {
      return res.status(400).json({
        status: false,
        error_type: "order",
        message: "Cannot cancel a delivered order",
      });
    }

    if (order.delivery_status === "cancelled") {
      return res.status(400).json({
        status: false,
        error_type: "order",
        message: "Order is already cancelled",
      });
    }

    // Cancel order
    await order.cancelOrder(reason || "Cancelled by user");

    res.status(200).json({
      status: true,
      message: "Order cancelled successfully",
      order_id: order.order_id,
    });
  } catch (error) {
    console.error("Cancel order error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue.",
    });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrderDetails,
  cancelOrder,
};
