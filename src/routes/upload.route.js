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
const {
  API_ROUTES,
  VALIDATION_RULES,
  UPLOAD_FOLDER,
} = require("../../constants");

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
  maxFileSize: VALIDATION_RULES.FILE_SIZE.MAX_GENERAL,
  folder: UPLOAD_FOLDER.UPLOADS,
});

const imageUpload = configureMulterS3({
  allowedMimeTypes: ["image/jpeg", "image/png", "image/gif", "image/webp"],
  maxFileSize: VALIDATION_RULES.FILE_SIZE.MAX_IMAGE,
  folder: UPLOAD_FOLDER.IMAGES,
});

const documentUpload = configureMulterS3({
  allowedMimeTypes: ["image/jpeg", "image/png", "application/pdf"],
  maxFileSize: VALIDATION_RULES.FILE_SIZE.MAX_DOCUMENT,
  folder: UPLOAD_FOLDER.DOCUMENTS,
});

// Upload single file (general purpose)
router.post(
  API_ROUTES.UPLOAD.FILE_UPLOAD.SINGLE,
  [
    generalUpload.single("file"),
    commonValidations.fileFolder("folder"),
    handleValidationErrors,
  ],
  uploadSingleFileController
);

// Upload multiple files (general purpose)
router.post(
  API_ROUTES.UPLOAD.FILE_UPLOAD.MULTIPLE,
  [
    generalUpload.array("files", 5), // Maximum 5 files
    commonValidations.fileFolder("folder"),
    handleValidationErrors,
  ],
  uploadMultipleFilesController
);

// Upload profile image (specific for user profiles)
router.post(
  API_ROUTES.UPLOAD.FILE_UPLOAD.PROFILE_IMAGE,
  [imageUpload.single("file"), handleValidationErrors],
  uploadProfileImageController
);

// Upload vehicle document (specific for vehicle documents) - Old endpoint
router.post(
  API_ROUTES.UPLOAD.FILE_UPLOAD.VEHICLE_DOCUMENT,
  [
    documentUpload.single("file"),
    commonValidations.vehicleIdForDocument("vehicle_id"),
    commonValidations.documentType("document_type"),
    handleValidationErrors,
  ],
  uploadVehicleDocumentController
);

// Upload vehicle document (new endpoint with garage integration)
router.post(
  API_ROUTES.UPLOAD.FILE_UPLOAD.VEHICLE_DOC,
  [
    documentUpload.single("doc_file"),
    commonValidations.userIdForDocument("user_id"),
    commonValidations.vehicleIdRequired("vehicle_id"),
    commonValidations.docType("doc_type"),
    commonValidations.docName("doc_name"),
    commonValidations.docNumber("doc_number"),
    handleValidationErrors,
  ],
  uploadVehicleDocumentController
);

// Get file information by file ID
router.get(
  API_ROUTES.UPLOAD.FILE_MANAGEMENT.INFO,
  [commonValidations.verificationId("file_id"), handleValidationErrors],
  getFileInfoController
);

// Get file URL by file ID
router.get(
  API_ROUTES.UPLOAD.FILE_MANAGEMENT.URL,
  [commonValidations.verificationId("file_id"), handleValidationErrors],
  getFileUrlController
);

// Delete file by file ID
router.delete(
  API_ROUTES.UPLOAD.FILE_MANAGEMENT.DELETE,
  [commonValidations.verificationId("file_id"), handleValidationErrors],
  deleteFileController
);

module.exports = router;
