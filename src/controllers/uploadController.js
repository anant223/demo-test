const {
  uploadSingleFile,
  uploadMultipleFiles,
  deleteFileFromS3,
  getFileUrl,
  checkFileExists,
  getFileMetadata,
  configureMulterS3,
} = require("../utils/s3Utils");
const {
  SUCCESS_MESSAGES,
  ERROR_MESSAGES,
  HTTP_STATUS,
  RESPONSE_STATUS,
} = require("../../constants");
const User = require("../models/User.js");

/**
 * Upload single file to S3
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const uploadSingleFileController = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.NO_FILE_UPLOADED,
      });
    }

    const { folder = "uploads" } = req.body;
    const result = await uploadSingleFile(req.file, folder);

    if (!result.success) {
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.FILE_UPLOAD_FAILED,
        error: result.error,
      });
    }

    res.status(HTTP_STATUS.OK).json({
      status: RESPONSE_STATUS.TRUE,
      message: SUCCESS_MESSAGES.FILE_UPLOADED_SUCCESSFULLY,
      data: {
        file_id: result.key,
        file_url: result.url,
        original_name: result.originalName,
        file_size: result.size,
        mime_type: result.mimetype,
        bucket: result.bucket,
        uploaded_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ Error in uploadSingleFileController:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      status: RESPONSE_STATUS.FALSE,
      message: ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
      error: error.message,
    });
  }
};

/**
 * Upload multiple files to S3
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const uploadMultipleFilesController = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.NO_FILES_UPLOADED,
      });
    }

    const { folder = "uploads" } = req.body;
    const results = await uploadMultipleFiles(req.files, folder);

    const successfulUploads = results.filter((result) => result.success);
    const failedUploads = results.filter((result) => !result.success);

    const responseData = {
      total_files: req.files.length,
      successful_uploads: successfulUploads.length,
      failed_uploads: failedUploads.length,
      files: successfulUploads.map((result) => ({
        file_id: result.key,
        file_url: result.url,
        original_name: result.originalName,
        file_size: result.size,
        mime_type: result.mimetype,
        bucket: result.bucket,
        uploaded_at: new Date().toISOString(),
      })),
    };

    if (failedUploads.length > 0) {
      responseData.failed_files = failedUploads.map((result) => ({
        original_name: result.originalName,
        error: result.error,
      }));
    }

    res.status(HTTP_STATUS.OK).json({
      status: RESPONSE_STATUS.TRUE,
      message: SUCCESS_MESSAGES.FILES_UPLOADED_SUCCESSFULLY,
      data: responseData,
    });
  } catch (error) {
    console.error("❌ Error in uploadMultipleFilesController:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      status: RESPONSE_STATUS.FALSE,
      message: ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
      error: error.message,
    });
  }
};

/**
 * Delete file from S3
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const deleteFileController = async (req, res) => {
  try {
    const { file_id } = req.query;

    if (!file_id) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.FILE_ID_REQUIRED,
      });
    }

    // Check if file exists
    const fileExists = await checkFileExists(file_id);
    if (!fileExists) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.FILE_NOT_FOUND,
      });
    }

    const success = await deleteFileFromS3(file_id);

    if (!success) {
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.FILE_DELETE_FAILED,
      });
    }

    res.status(HTTP_STATUS.OK).json({
      status: RESPONSE_STATUS.TRUE,
      message: SUCCESS_MESSAGES.FILE_DELETED_SUCCESSFULLY,
      data: {
        file_id: file_id,
        deleted_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ Error in deleteFileController:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      status: RESPONSE_STATUS.FALSE,
      message: ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
      error: error.message,
    });
  }
};

/**
 * Get file information
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getFileInfoController = async (req, res) => {
  try {
    const { file_id } = req.query;
    if (!file_id) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.FILE_ID_REQUIRED,
      });
    }
    // Check if file exists
    const fileExists = await checkFileExists(file_id);
    if (!fileExists) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.FILE_NOT_FOUND,
      });
    }

    const metadata = await getFileMetadata(file_id);
    const fileUrl = getFileUrl(file_id);

    res.status(HTTP_STATUS.OK).json({
      status: RESPONSE_STATUS.TRUE,
      message: SUCCESS_MESSAGES.FILE_INFO_RETRIEVED,
      data: {
        file_id: file_id,
        file_url: fileUrl,
        file_size: metadata.size,
        content_type: metadata.contentType,
        last_modified: metadata.lastModified,
        etag: metadata.etag,
      },
    });
  } catch (error) {
    console.error("❌ Error in getFileInfoController:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      status: RESPONSE_STATUS.FALSE,
      message: ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
      error: error.message,
    });
  }
};

/**
 * Get file URL by file ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getFileUrlController = async (req, res) => {
  try {
    const { file_id } = req.query;

    if (!file_id) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.FILE_ID_REQUIRED,
      });
    }

    // Check if file exists
    const fileExists = await checkFileExists(file_id);
    if (!fileExists) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.FILE_NOT_FOUND,
      });
    }

    const fileUrl = getFileUrl(file_id);

    res.status(HTTP_STATUS.OK).json({
      status: RESPONSE_STATUS.TRUE,
      message: SUCCESS_MESSAGES.FILE_URL_RETRIEVED,
      data: {
        file_id: file_id,
        file_url: fileUrl,
      },
    });
  } catch (error) {
    console.error("❌ Error in getFileUrlController:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      status: RESPONSE_STATUS.FALSE,
      message: ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
      error: error.message,
    });
  }
};

/**
 * Upload profile image (specific for user profiles)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const uploadProfileImageController = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.NO_FILE_UPLOADED,
      });
    }

    // Validate image type
    const allowedImageTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
    ];
    if (!allowedImageTypes.includes(req.file.mimetype)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.INVALID_IMAGE_TYPE,
      });
    }

    const result = await uploadSingleFile(req.file, "profile-images");

    if (!result.success) {
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.FILE_UPLOAD_FAILED,
        error: result.error,
      });
    }

    res.status(HTTP_STATUS.OK).json({
      status: RESPONSE_STATUS.TRUE,
      message: SUCCESS_MESSAGES.PROFILE_IMAGE_UPLOADED,
      data: {
        file_id: result.key,
        file_url: result.url,
        original_name: result.originalName,
        file_size: result.size,
        mime_type: result.mimetype,
        uploaded_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ Error in uploadProfileImageController:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      status: RESPONSE_STATUS.FALSE,
      message: ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
      error: error.message,
    });
  }
};

/**
 * Upload vehicle document (specific for vehicle documents)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const uploadVehicleDocumentController = async (req, res) => {
  try {
    const { user_id, vehicle_id, doc_name, doc_type, doc_number } = req.body;

    // Check if this is the new endpoint (has user_id) or old endpoint
    const isNewEndpoint = !!user_id;

    // For new endpoint, validate required parameters
    if (isNewEndpoint) {
      if (!user_id || !vehicle_id || !doc_type) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          status: RESPONSE_STATUS.FALSE,
          message: ERROR_MESSAGES.INVALID_PARAMETER,
        });
      }
    }

    // Validate file
    if (!req.file) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.NO_FILE_UPLOADED,
      });
    }

    // Handle old endpoint (backward compatibility)
    if (!isNewEndpoint) {
      // Old endpoint logic
      const { vehicle_id, document_type } = req.body;

      // Validate document type
      const allowedDocumentTypes = [
        "image/jpeg",
        "image/png",
        "application/pdf",
      ];
      if (!allowedDocumentTypes.includes(req.file.mimetype)) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          status: RESPONSE_STATUS.FALSE,
          message: ERROR_MESSAGES.INVALID_DOCUMENT_TYPE,
        });
      }

      const folder = `vehicle-documents/${vehicle_id || "general"}`;
      const result = await uploadSingleFile(req.file, folder);

      if (!result.success) {
        return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
          status: RESPONSE_STATUS.FALSE,
          message: ERROR_MESSAGES.FILE_UPLOAD_FAILED,
          error: result.error,
        });
      }

      return res.status(HTTP_STATUS.OK).json({
        status: RESPONSE_STATUS.TRUE,
        message: SUCCESS_MESSAGES.VEHICLE_DOCUMENT_UPLOADED,
        data: {
          file_id: result.key,
          file_url: result.url,
          original_name: result.originalName,
          file_size: result.size,
          mime_type: result.mimetype,
          document_type: document_type,
          vehicle_id: vehicle_id,
          uploaded_at: new Date().toISOString(),
        },
      });
    }

    // New endpoint logic
    // Validate document type enum
    const validDocTypes = ["vehicle_doc", "other"];
    if (!validDocTypes.includes(doc_type)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // If doc_type is vehicle_doc, validate doc_name is one of the valid vehicle doc types
    if (doc_type === "vehicle_doc") {
      const validVehicleDocTypes = [
        "registration",
        "insurance",
        "pollution",
        "fitness",
        "permit",
      ];
      if (!doc_name || !validVehicleDocTypes.includes(doc_name.toLowerCase())) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          status: RESPONSE_STATUS.FALSE,
          message: ERROR_MESSAGES.INVALID_PARAMETER,
        });
      }
    }

    // If doc_type is "other", validate required fields
    if (doc_type === "other") {
      if (!doc_name || !doc_number) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          status: RESPONSE_STATUS.FALSE,
          message: ERROR_MESSAGES.INVALID_PARAMETER,
        });
      }
    }

    // Find user by email or phone number
    let user;
    user = await User.findByEmailOrPhone(user_id);

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.INVALID_USER_ID,
      });
    }

    // Check if user has garage, if not initialize it
    if (!user.garage) {
      user.garage = {
        security_code: "",
        vehicles: [],
      };
    }

    // Find vehicle in user's garage by vehicle_number
    const vehicle = user.garage.vehicles.find(
      (v) => v.vehicle_info?.vehicle_number === vehicle_id
    );

    if (!vehicle) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.VEHICLE_NOT_FOUND_IN_GARAGE_SPECIFIC,
      });
    }

    // Upload file to S3
    const folder = `vehicle-documents/${vehicle_id}`;
    const result = await uploadSingleFile(req.file, folder);

    if (!result.success) {
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        status: RESPONSE_STATUS.FALSE,
        message: ERROR_MESSAGES.DOC_UPLOAD_FAILED,
        error: result.error,
      });
    }

    // Update vehicle documents based on doc_type
    if (doc_type === "vehicle_doc") {
      // Determine the specific document type from doc_name
      const specificDocType = doc_name?.toLowerCase();
      const validVehicleDocFields = [
        "registration",
        "insurance",
        "pollution",
        "fitness",
        "permit",
      ];

      if (specificDocType && validVehicleDocFields.includes(specificDocType)) {
        // Initialize vehicle_documents if it doesn't exist
        if (!vehicle.vehicle_documents) {
          vehicle.vehicle_documents = {
            insurance: { file_url: "" },
            pollution: { file_url: "" },
            registration: { file_url: "" },
            fitness: { file_url: "" },
            permit: { file_url: "" },
            other_documents: [],
          };
        } else {
          // Ensure all fields exist (for existing documents that might not have fitness/permit)
          if (!vehicle.vehicle_documents.insurance) {
            vehicle.vehicle_documents.insurance = { file_url: "" };
          }
          if (!vehicle.vehicle_documents.pollution) {
            vehicle.vehicle_documents.pollution = { file_url: "" };
          }
          if (!vehicle.vehicle_documents.registration) {
            vehicle.vehicle_documents.registration = { file_url: "" };
          }
          if (!vehicle.vehicle_documents.fitness) {
            vehicle.vehicle_documents.fitness = { file_url: "" };
          }
          if (!vehicle.vehicle_documents.permit) {
            vehicle.vehicle_documents.permit = { file_url: "" };
          }
          if (!vehicle.vehicle_documents.other_documents) {
            vehicle.vehicle_documents.other_documents = [];
          }
        }
        // Update the specific document field with the file URL
        vehicle.vehicle_documents[specificDocType] = {
          file_url: result.url,
        };
      } else {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          status: RESPONSE_STATUS.FALSE,
          message: ERROR_MESSAGES.INVALID_PARAMETER,
        });
      }
    } else if (doc_type === "other") {
      // Add to other_documents array
      if (!vehicle.vehicle_documents) {
        vehicle.vehicle_documents = {
          insurance: { file_url: "" },
          pollution: { file_url: "" },
          registration: { file_url: "" },
          fitness: { file_url: "" },
          permit: { file_url: "" },
          other_documents: [],
        };
      } else {
        // Ensure other_documents array exists
        if (!vehicle.vehicle_documents.other_documents) {
          vehicle.vehicle_documents.other_documents = [];
        }
        // Ensure other fields exist for consistency
        if (!vehicle.vehicle_documents.insurance) {
          vehicle.vehicle_documents.insurance = { file_url: "" };
        }
        if (!vehicle.vehicle_documents.pollution) {
          vehicle.vehicle_documents.pollution = { file_url: "" };
        }
        if (!vehicle.vehicle_documents.registration) {
          vehicle.vehicle_documents.registration = { file_url: "" };
        }
        if (!vehicle.vehicle_documents.fitness) {
          vehicle.vehicle_documents.fitness = { file_url: "" };
        }
        if (!vehicle.vehicle_documents.permit) {
          vehicle.vehicle_documents.permit = { file_url: "" };
        }
      }
      // Add new document to other_documents array
      vehicle.vehicle_documents.other_documents.push({
        doc_name: doc_name,
        doc_number: doc_number,
        doc_url: result.url,
      });
    }

    // Save user with updated vehicle documents
    await user.save();

    res.status(HTTP_STATUS.OK).json({
      status: RESPONSE_STATUS.TRUE,
      message: SUCCESS_MESSAGES.VEHICLE_DOCUMENT_UPLOADED_GARAGE,
    });
  } catch (error) {
    console.error("❌ Error in uploadVehicleDocumentController:", error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      status: RESPONSE_STATUS.FALSE,
      message: ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
      error: error.message,
    });
  }
};

module.exports = {
  uploadSingleFileController,
  uploadMultipleFilesController,
  deleteFileController,
  getFileInfoController,
  getFileUrlController,
  uploadProfileImageController,
  uploadVehicleDocumentController,
};
