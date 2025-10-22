const express = require("express");
const router = express.Router();
const {
  handleValidationErrors,
  commonValidations,
} = require("../middleware/validation.js");
const { configureMulterS3 } = require("../utils/s3Utils.js");
const {
  uploadSingleFileController,
  uploadMultipleFilesController,
  deleteFileController,
  getFileInfoController,
  getFileUrlController,
  uploadProfileImageController,
  uploadVehicleDocumentController,
} = require("../controllers/uploadController.js");

// Configure multer for different upload types
const generalUpload = configureMulterS3({
  allowedMimeTypes: [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "application/pdf",
    "text/plain",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
  maxFileSize: 10 * 1024 * 1024, // 10MB
  folder: "uploads",
});

const imageUpload = configureMulterS3({
  allowedMimeTypes: ["image/jpeg", "image/png", "image/gif", "image/webp"],
  maxFileSize: 5 * 1024 * 1024, // 5MB
  folder: "images",
});

const documentUpload = configureMulterS3({
  allowedMimeTypes: ["image/jpeg", "image/png", "application/pdf"],
  maxFileSize: 15 * 1024 * 1024, // 15MB
  folder: "documents",
});

// Upload single file (general purpose)
router.post(
  "/upload/single",
  [
    generalUpload.single("file"),
    commonValidations.fileFolder("folder"),
    handleValidationErrors,
  ],
  uploadSingleFileController
);

// Upload multiple files (general purpose)
router.post(
  "/upload/multiple",
  [
    generalUpload.array("files", 5), // Maximum 5 files
    commonValidations.fileFolder("folder"),
    handleValidationErrors,
  ],
  uploadMultipleFilesController
);

// Upload profile image (specific for user profiles)
router.post(
  "/upload/profile-image",
  [imageUpload.single("file"), handleValidationErrors],
  uploadProfileImageController
);

// Upload vehicle document (specific for vehicle documents)
router.post(
  "/upload/vehicle-document",
  [
    documentUpload.single("file"),
    commonValidations.vehicleIdForDocument("vehicle_id"),
    commonValidations.documentType("document_type"),
    handleValidationErrors,
  ],
  uploadVehicleDocumentController
);

// Get file information by file ID
router.get(
  "/file/info",
  [commonValidations.verificationId("file_id"), handleValidationErrors],
  getFileInfoController
);

// Get file URL by file ID
router.get(
  "/file/url",
  [commonValidations.verificationId("file_id"), handleValidationErrors],
  getFileUrlController
);

// Delete file by file ID
router.delete(
  "/file/delete",
  [commonValidations.verificationId("file_id"), handleValidationErrors],
  deleteFileController
);

module.exports = router;
