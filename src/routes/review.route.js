const express = require("express");
const router = express.Router();
const {
  submitReview,
  getProductReviews,
  getUserReviews,
  getAverageRating,
  getUserFeedback,
} = require("../controllers/reviewController.js");
const {
  handleValidationErrors,
  commonValidations,
} = require("../middleware/validation.js");
const { body } = require("express-validator");
const { VALIDATION_MESSAGES, API_ROUTES } = require("../../constants");

/**
 * Submit Review - Submit a new review for a product
 * POST /api/review-submit
 */
router.post(
  API_ROUTES.REVIEW.SUBMIT_REVIEW,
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
    body("product_type")
      .notEmpty()
      .withMessage("Product type is required")
      .isString()
      .withMessage("Product type must be a string")
      .trim(),
    body("rating")
      .notEmpty()
      .withMessage("Rating is required")
      .isFloat({ min: 0, max: 5 })
      .withMessage("Rating must be between 0 and 5"),
    body("review_title")
      .notEmpty()
      .withMessage("Review title is required")
      .isString()
      .withMessage("Review title must be a string")
      .isLength({ min: 3, max: 200 })
      .withMessage("Review title must be between 3 and 200 characters")
      .trim(),
    body("review_text")
      .notEmpty()
      .withMessage("Review text is required")
      .isString()
      .withMessage("Review text must be a string")
      .isLength({ min: 10, max: 5000 })
      .withMessage("Review text must be between 10 and 5000 characters")
      .trim(),
    body("media_files")
      .optional()
      .isArray()
      .withMessage("Media files must be an array"),
    body("media_files.*")
      .optional()
      .isURL()
      .withMessage("Each media file must be a valid URL"),
    body("verified_purchase")
      .optional()
      .isBoolean()
      .withMessage("Verified purchase must be a boolean"),
    body("review_type")
      .optional()
      .isIn(["app", "qr", "order_service", "service_history", "all", "other"])
      .withMessage(
        "Review type must be one of: app, qr, order_service, service_history, all, other"
      ),
    body("user_name").optional().isString().trim(),
    body("user_review_message")
      .optional()
      .isString()
      .isLength({ min: 0, max: 5000 })
      .withMessage("User review message must not exceed 5000 characters")
      .trim(),
    body("user_rating")
      .optional()
      .isFloat({ min: 0, max: 5 })
      .withMessage("User rating must be between 0 and 5"),
    handleValidationErrors,
  ],
  submitReview
);

/**
 * Get Product Reviews - Get all reviews for a specific product
 * GET /api/reviews/:product_type
 */
router.get(API_ROUTES.REVIEW.GET_PRODUCT_REVIEWS, getProductReviews);

/**
 * Get User Reviews - Get all reviews by a specific user
 * GET /api/reviews/user/:user_id
 */
router.get(API_ROUTES.REVIEW.GET_USER_REVIEWS, getUserReviews);

/**
 * Get Average Rating - Get average rating statistics for a product
 * GET /api/reviews/rating/:product_type
 */
router.get(API_ROUTES.REVIEW.GET_AVERAGE_RATING, getAverageRating);

/**
 * Get User Feedback - Get reviews by type with pagination
 * POST /api/user-feedback
 */
router.post(
  API_ROUTES.REVIEW.USER_FEEDBACK,
  [
    body("review_type")
      .optional()
      .isIn(["app", "qr", "service_history", "all"])
      .withMessage("Review type must be one of: app, qr, service_history, all"),
    body("limits")
      .notEmpty()
      .withMessage("Limits is required")
      .isNumeric()
      .withMessage("Limits must be a number")
      .custom((value) => {
        const numValue = parseInt(value);
        if (numValue <= 0) {
          throw new Error("Limits must be greater than 0");
        }
        return true;
      }),
    body("page")
      .notEmpty()
      .withMessage("Page is required")
      .isNumeric()
      .withMessage("Page must be a number")
      .custom((value) => {
        const numValue = parseInt(value);
        if (numValue < 1) {
          throw new Error("Page must be at least 1");
        }
        return true;
      }),
    handleValidationErrors,
  ],
  getUserFeedback
);

module.exports = router;
