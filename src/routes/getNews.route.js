const express = require("express");
const router = express.Router();
const {
  handleValidationErrors,
  commonValidations,
} = require("../middleware/validation.js");
const {
  getNewsList,
  getNewsById,
  getNewsByType,
} = require("../controllers/getNewsController.js");

// Get News List - Fetch news with pagination
router.get(
  "/user/news/list",
  [
    // Optional validation for query parameters
    commonValidations.optionalLimit("limit"),
    commonValidations.optionalPage("page"),
    commonValidations.optionalNewsType("news_type"),
    handleValidationErrors,
  ],
  getNewsList
);

// Get News by ID - Get specific news article
router.get(
  "/user/news/:news_id",
  [
    commonValidations.newsIdParam("news_id"),
    handleValidationErrors,
  ],
  getNewsById
);

// Get News by Type - Get news filtered by type
router.get(
  "/user/news/type/:news_type",
  [
    commonValidations.newsTypeParam("news_type"),
    commonValidations.optionalLimit("limit"),
    commonValidations.optionalPage("page"),
    handleValidationErrors,
  ],
  getNewsByType
);

module.exports = router;

