const express = require("express");
const router = express.Router();
const {
  handleValidationErrors,
  commonValidations,
} = require("../middleware/validation.js");
const {
  postNews,
  getAllNews,
  getNewsById,
  updateNews,
  deleteNews,
} = require("../controllers/newsController.js");

// Post News - Create new news article
router.post(
  "/admin/news-post",
  [
    // Validation for news posting
    commonValidations.newsBanner("banner"),
    commonValidations.newsType("news_type"),
    commonValidations.newsHeading("heading"),
    commonValidations.newsContent("news"),
    handleValidationErrors,
  ],
  postNews
);

// Get All News - Get all published news
router.get(
  "/admin/news",
  [
    // Optional validation for query parameters
    commonValidations.optionalNewsType("news_type"),
    handleValidationErrors,
  ],
  getAllNews
);

// Get News by ID - Get specific news article
router.get(
  "/admin/news/:news_id",
  [
    commonValidations.newsIdParam("news_id"),
    handleValidationErrors,
  ],
  getNewsById
);

// Update News - Update existing news article
router.put(
  "/admin/news/:news_id",
  [
    commonValidations.newsIdParam("news_id"),
    commonValidations.optionalNewsBanner("banner"),
    commonValidations.optionalNewsType("news_type"),
    commonValidations.optionalNewsHeading("heading"),
    commonValidations.optionalNewsContent("news"),
    handleValidationErrors,
  ],
  updateNews
);

// Delete News - Delete news article
router.delete(
  "/admin/news/:news_id",
  [
    commonValidations.newsIdParam("news_id"),
    handleValidationErrors,
  ],
  deleteNews
);

module.exports = router;

