const QRCode = require('qrcode');
const crypto = require('crypto');
const { SUCCESS_MESSAGES, ERROR_MESSAGES } = require("../../constants");

/**
 * Generate unique QR ID
 * @returns {string} - Unique QR ID
 */
const generateQRId = () => {
  return crypto.randomBytes(16).toString('hex');
};

/**
 * Generate QR Code - Generate QR codes based on provided parameters
 * POST /api/generate-qr
 */
const generateQRCode = async (req, res) => {
  try {
    const { generer_id, qr_unit, genreated_by } = req.body;

    // Validate input parameters
    if (!generer_id || !qr_unit || !genreated_by) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Convert qr_unit to number
    const unitCount = parseInt(qr_unit);
    if (isNaN(unitCount) || unitCount <= 0 || unitCount > 100) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    const qrList = [];

    // Generate QR codes based on qr_unit
    for (let i = 0; i < unitCount; i++) {
      const qrId = generateQRId();
      
      // Create QR data payload
      const qrData = {
        qr_id: qrId,
        generer_id: generer_id,
        generated_by: genreated_by,
        timestamp: new Date().toISOString(),
        unit_number: i + 1,
        total_units: unitCount
      };

      // Generate QR code data URL
      let qrImageUrl;
      try {
        const qrDataString = JSON.stringify(qrData);
        qrImageUrl = await QRCode.toDataURL(qrDataString, {
          width: 300,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        });
      } catch (qrError) {
        console.error("QR Code generation error:", qrError);
        return res.status(500).json({
          status: false,
          error_type: "other",
          message: ERROR_MESSAGES.QR_GENERATION_FAILED,
        });
      }

      // Create QR list entry
      const qrEntry = {
        qr_image: `https://digivahan.in/api/Qr_cloud_storage/qr_id-${qrId}`,
        qr_data: `https://digivahan.in/api/send-notification-page/qr_id-${qrId}`
      };

      qrList.push(qrEntry);

      // In a real application, you would:
      // 1. Save the QR code image to cloud storage
      // 2. Store the QR data in database
      // 3. Update the URLs with actual cloud storage URLs
      
      console.log(`Generated QR Code ${i + 1}/${unitCount} for generer_id: ${generer_id}`);
    }

    // Return success response
    res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.QR_GENERATED_SUCCESSFULLY,
      qr_list: qrList,
    });

  } catch (error) {
    console.error("Generate QR Code error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get QR Code Details - Get details of a specific QR code
 * GET /api/qr/:qrId
 */
const getQRCodeDetails = async (req, res) => {
  try {
    const { qrId } = req.params;

    if (!qrId) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // In a real application, you would fetch this from database
    // For now, return mock data
    res.status(200).json({
      status: true,
      message: "QR Code details retrieved successfully",
      qr_id: qrId,
      qr_image: `https://digivahan.in/api/Qr_cloud_storage/qr_id-${qrId}`,
      qr_data: `https://digivahan.in/api/send-notification-page/qr_id-${qrId}`,
      status: "active",
      created_at: new Date().toISOString(),
    });

  } catch (error) {
    console.error("Get QR Code details error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Validate QR Code - Validate a QR code and return its data
 * POST /api/validate-qr
 */
const validateQRCode = async (req, res) => {
  try {
    const { qr_data } = req.body;

    if (!qr_data) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // In a real application, you would:
    // 1. Parse the QR data
    // 2. Validate against database
    // 3. Return appropriate response

    res.status(200).json({
      status: true,
      message: "QR Code validated successfully",
      qr_data: qr_data,
      is_valid: true,
      validated_at: new Date().toISOString(),
    });

  } catch (error) {
    console.error("Validate QR Code error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

module.exports = {
  generateQRCode,
  getQRCodeDetails,
  validateQRCode,
};
