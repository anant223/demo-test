const User = require("../models/User");
const DeviceData = require("../models/DeviceData");
const { SUCCESS_MESSAGES, ERROR_MESSAGES } = require("../../constants");

/**
 * Get Details Controller
 * Handles fetching user details based on details_type parameter
 */

/**
 * Get user details based on details_type
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getUserDetails = async (req, res) => {
  try {
    const { user_id, details_type } = req.body;

    // Validate required fields
    if (!user_id || !details_type) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Validate details_type
    const validDetailsTypes = [
      "all",
      "basic_details",
      "public_details",
      "address_book",
      "emergency_contacts",
      "garage",
      "Device_id",
      "Account_status",
      "suspend_time",
      "chat_room"
    ];

    if (!validDetailsTypes.includes(details_type)) {
      return res.status(400).json({
        status: false,
        error_type: "other",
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

    let responseData = {};
    let message = "";

    switch (details_type) {
      case "all":
        // Return complete user object (excluding sensitive data)
        const userData = user.toObject();
        delete userData.basic_details.password;
        delete userData.old_passwords;
        responseData = { user: userData };
        message = SUCCESS_MESSAGES.USER_DETAILS_FETCHED;
        break;

      case "basic_details":
        responseData = {
          user: {
            basic_details: {
              profile_pic_url: user.basic_details.profile_pic_url || "",
              first_name: user.basic_details.first_name || "",
              last_name: user.basic_details.last_name || "",
              phone_number: user.basic_details.phone_number || "",
              phone_number_verified: user.basic_details.phone_number_verified || false,
              is_phone_number_primary: user.basic_details.is_phone_number_primary || false,
              email: user.basic_details.email || "",
              is_email_verified: user.basic_details.is_email_verified || false,
              is_email_primary: user.basic_details.is_email_primary || false,
              password: "", // Never return password
              occupation: user.basic_details.occupation || "",
              profile_completion_percent: user.basic_details.profile_completion_percent || 0
            }
          }
        };
        message = SUCCESS_MESSAGES.USER_DETAILS_FETCHED;
        break;

      case "public_details":
        responseData = {
          user: {
            public_details: {
              public_pic_url: user.public_details.public_pic_url || "",
              nick_name: user.public_details.nick_name || "",
              address: user.public_details.address || "",
              age: user.public_details.age || 0,
              gender: user.public_details.gender || ""
            }
          }
        };
        message = SUCCESS_MESSAGES.USER_DETAILS_FETCHED;
        break;

      case "address_book":
        responseData = {
          address_book: user.address_book || []
        };
        message = SUCCESS_MESSAGES.USER_ADDRESSBOOK_FETCHED;
        break;

      case "emergency_contacts":
        responseData = {
          emergency_contacts: user.emergency_contacts || []
        };
        message = SUCCESS_MESSAGES.USER_EMERGENCY_CONTACTS_FETCHED;
        break;

      case "garage":
        // Get garage data from user's garage field
        responseData = {
          garage: {
            vehicles: user.garage?.vehicles || []
          }
        };
        message = SUCCESS_MESSAGES.USER_GARAGE_DETAILS_FETCHED;
        break;

      case "Device_id":
        // Get device data from DeviceData model
        const deviceData = await DeviceData.find({ user_id: user._id.toString() });
        responseData = {
          device_list: deviceData.map(device => ({
            device_name: device.device_name || "",
            device_version: device.device_version || "",
            device_model: device.device_model || "",
            app_version: device.app_version || "",
            player_id: device.player_id || "",
            uuid: device.uuid || ""
          }))
        };
        message = SUCCESS_MESSAGES.USER_DEVICE_LIST_FETCHED;
        break;

      case "Account_status":
        responseData = {
          user_id: user._id.toString(),
          account_status: user.account_status || "ACTIVE",
          suspend_on: user.suspend_on || null,
          suspend_until: user.suspend_until || null,
          reason: user.suspend_reason || null
        };
        message = SUCCESS_MESSAGES.USER_ACCOUNT_STATUS_FETCHED;
        break;

      case "suspend_time":
        responseData = {
          user_id: user._id.toString(),
          suspend_on: user.suspend_on || null,
          suspend_until: user.suspend_until || null,
          reason: user.suspend_reason || null
        };
        message = SUCCESS_MESSAGES.USER_SUSPEND_TIME_FETCHED;
        break;

      case "chat_room":
        // Get chat room data from user's chat_room field
        responseData = {
          chat_box: user.chat_room || []
        };
        message = SUCCESS_MESSAGES.USER_CHAT_ROOM_FETCHED;
        break;

      default:
        return res.status(400).json({
          status: false,
          error_type: "other",
          message: ERROR_MESSAGES.INVALID_PARAMETER,
        });
    }

    return res.status(200).json({
      status: true,
      message: message,
      ...responseData
    });

  } catch (error) {
    console.error("Error in getUserDetails:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get multiple user details at once
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getMultipleUserDetails = async (req, res) => {
  try {
    const { user_id, details_types } = req.body;

    // Validate required fields
    if (!user_id || !details_types || !Array.isArray(details_types)) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Validate details_types
    const validDetailsTypes = [
      "basic_details",
      "public_details",
      "address_book",
      "emergency_contacts",
      "garage",
      "Device_id",
      "Account_status",
      "suspend_time",
      "chat_room"
    ];

    for (const type of details_types) {
      if (!validDetailsTypes.includes(type)) {
        return res.status(400).json({
          status: false,
          error_type: "other",
          message: ERROR_MESSAGES.INVALID_PARAMETER,
        });
      }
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

    const responseData = {};

    // Process each requested detail type
    for (const details_type of details_types) {
      switch (details_type) {
        case "basic_details":
          responseData.basic_details = {
            profile_pic_url: user.basic_details.profile_pic_url || "",
            first_name: user.basic_details.first_name || "",
            last_name: user.basic_details.last_name || "",
            phone_number: user.basic_details.phone_number || "",
            phone_number_verified: user.basic_details.phone_number_verified || false,
            is_phone_number_primary: user.basic_details.is_phone_number_primary || false,
            email: user.basic_details.email || "",
            is_email_verified: user.basic_details.is_email_verified || false,
            is_email_primary: user.basic_details.is_email_primary || false,
            occupation: user.basic_details.occupation || "",
            profile_completion_percent: user.basic_details.profile_completion_percent || 0
          };
          break;

        case "public_details":
          responseData.public_details = {
            public_pic_url: user.public_details.public_pic_url || "",
            nick_name: user.public_details.nick_name || "",
            address: user.public_details.address || "",
            age: user.public_details.age || 0,
            gender: user.public_details.gender || ""
          };
          break;

        case "address_book":
          responseData.address_book = user.address_book || [];
          break;

        case "emergency_contacts":
          responseData.emergency_contacts = user.emergency_contacts || [];
          break;

        case "garage":
          responseData.garage = {
            vehicles: user.garage?.vehicles || []
          };
          break;

        case "Device_id":
          const deviceData = await DeviceData.find({ user_id: user._id.toString() });
          responseData.device_list = deviceData.map(device => ({
            device_name: device.device_name || "",
            device_version: device.device_version || "",
            device_model: device.device_model || "",
            app_version: device.app_version || "",
            player_id: device.player_id || "",
            uuid: device.uuid || ""
          }));
          break;

        case "Account_status":
          responseData.account_status = {
            user_id: user._id.toString(),
            account_status: user.account_status || "ACTIVE",
            suspend_on: user.suspend_on || null,
            suspend_until: user.suspend_until || null,
            reason: user.suspend_reason || null
          };
          break;

        case "suspend_time":
          responseData.suspend_time = {
            user_id: user._id.toString(),
            suspend_on: user.suspend_on || null,
            suspend_until: user.suspend_until || null,
            reason: user.suspend_reason || null
          };
          break;

        case "chat_room":
          responseData.chat_room = user.chat_room || [];
          break;
      }
    }

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.USER_DETAILS_FETCHED,
      ...responseData
    });

  } catch (error) {
    console.error("Error in getMultipleUserDetails:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get user summary (basic info only)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getUserSummary = async (req, res) => {
  try {
    const { user_id } = req.params;

    if (!user_id) {
      return res.status(400).json({
        status: false,
        error_type: "other",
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

    const summary = {
      user_id: user._id.toString(),
      first_name: user.basic_details.first_name || "",
      last_name: user.basic_details.last_name || "",
      email: user.basic_details.email || "",
      phone_number: user.basic_details.phone_number || "",
      profile_pic_url: user.basic_details.profile_pic_url || "",
      account_status: user.account_status || "ACTIVE",
      profile_completion_percent: user.basic_details.profile_completion_percent || 0,
      created_at: user.createdAt,
      updated_at: user.updatedAt
    };

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.USER_SUMMARY_FETCHED,
      user: summary
    });

  } catch (error) {
    console.error("Error in getUserSummary:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

module.exports = {
  getUserDetails,
  getMultipleUserDetails,
  getUserSummary,
};
