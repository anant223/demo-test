const Review = require("../models/Review");
const User = require("../models/User");
const { ERROR_MESSAGES, SUCCESS_MESSAGES } = require("../../constants");

/**
 * Submit Review - Submit a new review for a product
 * POST /api/review-submit
 */
const submitReview = async (req, res) => {
  try {
    const {
      user_id,
      order_id,
      product_type,
      rating,
      review_title,
      review_text,
      media_files,
      verified_purchase,
      review_type,
      user_name,
      user_review_message,
      user_rating,
    } = req.body;

    // Validate required fields
    if (!user_id || typeof user_id !== "string" || user_id.trim() === "") {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    if (!order_id || typeof order_id !== "string" || order_id.trim() === "") {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    if (
      !product_type ||
      typeof product_type !== "string" ||
      product_type.trim() === ""
    ) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    if (!rating || isNaN(rating) || rating < 0 || rating > 5) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    if (
      !review_title ||
      typeof review_title !== "string" ||
      review_title.trim() === ""
    ) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    if (
      !review_text ||
      typeof review_text !== "string" ||
      review_text.trim() === ""
    ) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    // Validate media_files if provided
    if (media_files && !Array.isArray(media_files)) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    // Check if review already exists for this user, order, and product
    const existingReview = await Review.checkExistingReview(
      user_id.trim(),
      order_id.trim(),
      product_type.trim()
    );

    if (existingReview) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: "Review already submitted",
      });
    }

    // Create new review
    const newReview = new Review({
      user_id: user_id.trim(),
      order_id: order_id.trim(),
      product_type: product_type.trim(),
      rating: parseFloat(rating),
      review_title: review_title.trim(),
      review_text: review_text.trim(),
      media_files: media_files || [],
      verified_purchase: verified_purchase || false,
      review_type: review_type || "other",
      user_name: user_name || "",
      user_review_message: user_review_message || review_text.trim(),
      user_rating: user_rating || parseFloat(rating),
      status: "pending", // Reviews start as pending, can be approved later
      date: new Date(),
    });

    await newReview.save();

    res.status(200).json({
      status: "true",
      message: "Review submitted successfully",
    });
  } catch (error) {
    console.error("Submit review error:", error);

    // Check if it's a duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: "Review already submitted",
      });
    }

    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue.",
    });
  }
};

/**
 * Get Product Reviews - Get all reviews for a specific product
 * GET /api/reviews/:product_type
 */
const getProductReviews = async (req, res) => {
  try {
    const { product_type } = req.params;
    const { limit, skip, rating } = req.query;

    const options = {
      limit: parseInt(limit) || 50,
      skip: parseInt(skip) || 0,
      status: "approved",
      rating: rating ? parseInt(rating) : null,
    };

    const result = await Review.getReviewsByProduct(product_type, options);

    res.status(200).json({
      status: true,
      message: "Reviews retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Get product reviews error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue.",
    });
  }
};

/**
 * Get User Reviews - Get all reviews by a specific user
 * GET /api/reviews/user/:user_id
 */
const getUserReviews = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { limit, skip } = req.query;

    const options = {
      limit: parseInt(limit) || 50,
      skip: parseInt(skip) || 0,
    };

    const result = await Review.getUserReviews(user_id, options);

    res.status(200).json({
      status: true,
      message: "User reviews retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Get user reviews error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue.",
    });
  }
};

/**
 * Get Average Rating - Get average rating statistics for a product
 * GET /api/reviews/rating/:product_type
 */
const getAverageRating = async (req, res) => {
  try {
    const { product_type } = req.params;

    const ratingStats = await Review.getAverageRating(product_type);

    res.status(200).json({
      status: true,
      message: "Rating statistics retrieved successfully",
      data: ratingStats,
    });
  } catch (error) {
    console.error("Get average rating error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server Issue.",
    });
  }
};

/**
 * Get User Feedback - Get reviews by type with pagination
 * POST /api/user-feedback
 */
const getUserFeedback = async (req, res) => {
  try {
    const { review_type, limits, page } = req.body;

    // Validate review_type
    const validReviewTypes = ["app", "qr", "service_history", "all"];
    if (review_type && !validReviewTypes.includes(review_type)) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    // Validate limits
    const limit = parseInt(limits);
    if (isNaN(limit) || limit <= 0) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    // Validate page
    const pageNum = parseInt(page);
    if (isNaN(pageNum) || pageNum < 1) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: "You have entered invalid parameter",
      });
    }

    // Get reviews by type with pagination
    const result = await Review.getReviewsByType(review_type || "all", {
      limit,
      page: pageNum,
    });

    // Get unique user IDs from reviews (these are email or phone_number)
    const userIds = [
      ...new Set(result.reviews.map((review) => review.user_id)),
    ];

    // Fetch users by email or phone_number to get profile_pic_url
    const users = await User.find({
      $or: [
        { "basic_details.email": { $in: userIds } },
        { "basic_details.phone_number": { $in: userIds } },
      ],
    }).select(
      "basic_details.email basic_details.phone_number basic_details.profile_pic_url"
    );

    // Create a map of user_id (email/phone) to profile_pic_url for quick lookup
    const userProfileMap = {};
    users.forEach((user) => {
      const email = user.basic_details?.email || "";
      const phoneNumber = user.basic_details?.phone_number || "";

      // Map both email and phone to the same profile_pic_url
      if (email) {
        userProfileMap[email] = user.basic_details?.profile_pic_url || "";
      }
      if (phoneNumber) {
        userProfileMap[phoneNumber] = user.basic_details?.profile_pic_url || "";
      }
    });

    // Transform reviews to match required response format
    const transformedReviews = result.reviews.map((review) => ({
      reviewId: review._id.toString(),
      userId: review.user_id,
      review_type: review.review_type || "other",
      user_name: review.user_name || "",
      user_rating: review.user_rating || review.rating || 0,
      user_review_message:
        review.user_review_message ||
        review.review_text ||
        review.review_title ||
        "",
      profile_pic_url: userProfileMap[review.user_id] || "",
      date: review.date
        ? review.date.toISOString().split("T")[0]
        : review.created_at.toISOString().split("T")[0],
    }));

    res.status(200).json({
      status: true,
      message: "User feedbacks fetched successfully",
      data: transformedReviews,
    });
  } catch (error) {
    console.error("Get user feedback error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE || "Server not working.",
    });
  }
};

module.exports = {
  submitReview,
  getProductReviews,
  getUserReviews,
  getAverageRating,
  getUserFeedback,
};
