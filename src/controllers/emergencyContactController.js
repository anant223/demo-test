const User = require("../models/User");
const { SUCCESS_MESSAGES, ERROR_MESSAGES } = require("../../constants");
const { uploadSingleFile } = require("../utils/s3Utils");
const crypto = require("crypto");

/**
 * Emergency Contact Controller
 * Handles CRUD operations for user emergency contacts
 */

/**
 * Generate unique contact ID
 * @returns {string} - Unique contact ID
 */
const generateContactId = () => {
  return "EC" + crypto.randomBytes(4).toString('hex').toUpperCase();
};

/**
 * Process base64 image and upload to S3
 * @param {string} base64String - Base64 encoded image
 * @param {string} contactId - Contact ID for filename
 * @returns {Promise<string>} - Uploaded image URL
 */
const processAndUploadImage = async (base64String, contactId) => {
  try {
    if (!base64String || !base64String.startsWith('data:image/')) {
      throw new Error('Invalid base64 image format');
    }

    // Extract image data and format
    const matches = base64String.match(/^data:image\/([a-zA-Z]+);base64,(.+)$/);
    if (!matches) {
      throw new Error('Invalid base64 image format');
    }

    const imageFormat = matches[1];
    const imageData = matches[2];
    
    // Convert base64 to buffer
    const buffer = Buffer.from(imageData, 'base64');
    
    // Create a file-like object for upload
    const file = {
      buffer: buffer,
      originalname: `${contactId}.${imageFormat}`,
      mimetype: `image/${imageFormat}`,
      size: buffer.length
    };

    // Upload to S3
    const result = await uploadSingleFile(file, "emergency-contacts");
    return result.url;
  } catch (error) {
    console.error("Error processing base64 image:", error);
    throw error;
  }
};

/**
 * Manage emergency contacts (add, edit, delete)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const manageEmergencyContact = async (req, res) => {
  try {
    const {
      user_id,
      hit_type,
      contact_id,
      profile_pic,
      first_name,
      last_name,
      relation,
      phone_number,
      email
    } = req.body;

    // Validate required fields
    if (!user_id || !hit_type) {
      return res.status(400).json({
        status: false,
        error_type: "validation",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Validate hit_type
    if (!["add", "edit", "delete"].includes(hit_type)) {
      return res.status(400).json({
        status: false,
        error_type: "validation",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Find user by email or phone
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "user_id",
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Check if user is active and not deleted
    if (user.account_status === "DELETED") {
      return res.status(403).json({
        status: false,
        error_type: "user_id",
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Initialize emergency_contacts array if it doesn't exist
    if (!user.emergency_contacts) {
      user.emergency_contacts = [];
    }

    let contactData = {};
    let responseMessage = "";
    let action = "";

    switch (hit_type) {
      case "add":
        // Validate required fields for add
        if (!first_name || !last_name || !relation || !phone_number) {
          return res.status(400).json({
            status: false,
            error_type: "validation",
            message: ERROR_MESSAGES.INVALID_PARAMETER,
          });
        }

        // Generate new contact ID
        const newContactId = generateContactId();
        
        // Process profile picture if provided
        let profilePicUrl = "";
        if (profile_pic) {
          try {
            profilePicUrl = await processAndUploadImage(profile_pic, newContactId);
          } catch (error) {
            return res.status(400).json({
              status: false,
              error_type: "image",
              message: ERROR_MESSAGES.INVALID_IMAGE_FORMAT,
            });
          }
        }

        // Create new contact
        contactData = {
          contact_id: newContactId,
          first_name: first_name.trim(),
          last_name: last_name.trim(),
          relation: relation.trim(),
          phone_number: phone_number.trim(),
          email: email ? email.trim() : "",
          profile_pic: profilePicUrl,
          created_at: new Date(),
          updated_at: new Date()
        };

        // Add contact to user's emergency contacts
        user.emergency_contacts.push(contactData);
        await user.save();

        responseMessage = SUCCESS_MESSAGES.EMERGENCY_CONTACT_ADDED;
        action = "added";
        break;

      case "edit":
        // Validate contact_id for edit
        if (!contact_id) {
          return res.status(400).json({
            status: false,
            error_type: "validation",
            message: ERROR_MESSAGES.INVALID_PARAMETER,
          });
        }

        // Find existing contact
        const existingContactIndex = user.emergency_contacts.findIndex(
          contact => contact.contact_id === contact_id
        );

        if (existingContactIndex === -1) {
          return res.status(404).json({
            status: false,
            error_type: "invalid_id",
            message: ERROR_MESSAGES.EMERGENCY_CONTACT_NOT_FOUND,
          });
        }

        const existingContact = user.emergency_contacts[existingContactIndex];
        
        // Update fields if provided
        if (first_name && first_name.trim() !== "") {
          existingContact.first_name = first_name.trim();
        }
        if (last_name && last_name.trim() !== "") {
          existingContact.last_name = last_name.trim();
        }
        if (relation && relation.trim() !== "") {
          existingContact.relation = relation.trim();
        }
        if (phone_number && phone_number.trim() !== "") {
          existingContact.phone_number = phone_number.trim();
        }
        if (email !== undefined) {
          existingContact.email = email ? email.trim() : "";
        }
        if (profile_pic) {
          try {
            const profilePicUrl = await processAndUploadImage(profile_pic, contact_id);
            existingContact.profile_pic = profilePicUrl;
          } catch (error) {
            return res.status(400).json({
              status: false,
              error_type: "image",
              message: ERROR_MESSAGES.INVALID_IMAGE_FORMAT,
            });
          }
        }

        existingContact.updated_at = new Date();

        // Update the contact in the array
        user.emergency_contacts[existingContactIndex] = existingContact;
        await user.save();

        contactData = existingContact;
        responseMessage = SUCCESS_MESSAGES.EMERGENCY_CONTACT_UPDATED;
        action = "updated";
        break;

      case "delete":
        // Validate contact_id for delete
        if (!contact_id) {
          return res.status(400).json({
            status: false,
            error_type: "validation",
            message: ERROR_MESSAGES.INVALID_PARAMETER,
          });
        }

        // Find existing contact
        const contactToDeleteIndex = user.emergency_contacts.findIndex(
          contact => contact.contact_id === contact_id
        );

        if (contactToDeleteIndex === -1) {
          return res.status(404).json({
            status: false,
            error_type: "invalid_id",
            message: ERROR_MESSAGES.EMERGENCY_CONTACT_NOT_FOUND,
          });
        }

        const contactToDelete = user.emergency_contacts[contactToDeleteIndex];
        
        // Remove contact from array
        user.emergency_contacts.splice(contactToDeleteIndex, 1);
        await user.save();

        contactData = contactToDelete;
        responseMessage = SUCCESS_MESSAGES.EMERGENCY_CONTACT_DELETED;
        action = "deleted";
        break;

      default:
        return res.status(400).json({
          status: false,
          error_type: "validation",
          message: ERROR_MESSAGES.INVALID_PARAMETER,
        });
    }

    // Prepare response data
    const responseData = {
      contact_id: contactData.contact_id,
      first_name: contactData.first_name,
      last_name: contactData.last_name,
      relation: contactData.relation,
      phone_number: contactData.phone_number,
      email: contactData.email || "",
      profile_pic: contactData.profile_pic || ""
    };

    return res.status(200).json({
      status: true,
      message: responseMessage,
      data: responseData
    });

  } catch (error) {
    console.error("Error in manageEmergencyContact:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get all emergency contacts for a user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getEmergencyContacts = async (req, res) => {
  try {
    const { user_id } = req.params;

    if (!user_id) {
      return res.status(400).json({
        status: false,
        error_type: "validation",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Find user by email or phone
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "user_id",
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Check if user is active and not deleted
    if (user.account_status === "DELETED") {
      return res.status(403).json({
        status: false,
        error_type: "user_id",
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Get emergency contacts
    const emergencyContacts = user.emergency_contacts || [];

    // Format response data
    const contactsData = emergencyContacts.map(contact => ({
      contact_id: contact.contact_id,
      first_name: contact.first_name,
      last_name: contact.last_name,
      relation: contact.relation,
      phone_number: contact.phone_number,
      email: contact.email || "",
      profile_pic: contact.profile_pic || "",
      created_at: contact.created_at,
      updated_at: contact.updated_at
    }));

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.EMERGENCY_CONTACTS_RETRIEVED,
      data: {
        contacts: contactsData,
        total_contacts: contactsData.length
      }
    });

  } catch (error) {
    console.error("Error in getEmergencyContacts:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get specific emergency contact
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getEmergencyContact = async (req, res) => {
  try {
    const { user_id, contact_id } = req.params;

    if (!user_id || !contact_id) {
      return res.status(400).json({
        status: false,
        error_type: "validation",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Find user by email or phone
    const user = await User.findByEmailOrPhone(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "user_id",
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Check if user is active and not deleted
    if (user.account_status === "DELETED") {
      return res.status(403).json({
        status: false,
        error_type: "user_id",
        message: ERROR_MESSAGES.USER_DOES_NOT_EXIST,
      });
    }

    // Find specific contact
    const contact = user.emergency_contacts?.find(
      contact => contact.contact_id === contact_id
    );

    if (!contact) {
      return res.status(404).json({
        status: false,
        error_type: "invalid_id",
        message: ERROR_MESSAGES.EMERGENCY_CONTACT_NOT_FOUND,
      });
    }

    // Format response data
    const contactData = {
      contact_id: contact.contact_id,
      first_name: contact.first_name,
      last_name: contact.last_name,
      relation: contact.relation,
      phone_number: contact.phone_number,
      email: contact.email || "",
      profile_pic: contact.profile_pic || "",
      created_at: contact.created_at,
      updated_at: contact.updated_at
    };

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.EMERGENCY_CONTACT_RETRIEVED,
      data: contactData
    });

  } catch (error) {
    console.error("Error in getEmergencyContact:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

module.exports = {
  manageEmergencyContact,
  getEmergencyContacts,
  getEmergencyContact,
};
