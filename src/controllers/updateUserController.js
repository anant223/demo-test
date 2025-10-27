const User = require("../models/User");
const { SUCCESS_MESSAGES, ERROR_MESSAGES } = require("../../constants");
const { uploadSingleFile } = require("../utils/s3Utils");

/**
 * Update User Controller
 * Handles user profile updates including basic and public details
 */

/**
 * Update user details
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const updateUser = async (req, res) => {
  try {
    const {
      user_id,
      update_details,
      first_name,
      last_name,
      email,
      phone_number,
      occupation,
      nick_name,
      address,
      age,
      gender,
    } = req.body;

    // Validate required fields
    if (!user_id) {
      return res.status(400).json({
        status: false,
        error_type: "validation",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Validate update_details
    if (update_details && !["basic_details", "public_details"].includes(update_details)) {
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

    // Prepare update object
    const updateObject = {};
    let profileImageUrl = null;
    let publicImageUrl = null;

    // Handle file uploads
    if (req.files) {
      if (req.files.profile_image) {
        try {
          const profileImageResult = await uploadSingleFile(
            req.files.profile_image[0],
            "profile-images"
          );
          profileImageUrl = profileImageResult.url;
        } catch (error) {
          console.error("Error uploading profile image:", error);
          return res.status(500).json({
            status: false,
            error_type: "other",
            message: ERROR_MESSAGES.FILE_UPLOAD_FAILED,
          });
        }
      }

      if (req.files.public_image) {
        try {
          const publicImageResult = await uploadSingleFile(
            req.files.public_image[0],
            "public-images"
          );
          publicImageUrl = publicImageResult.url;
        } catch (error) {
          console.error("Error uploading public image:", error);
          return res.status(500).json({
            status: false,
            error_type: "other",
            message: ERROR_MESSAGES.FILE_UPLOAD_FAILED,
          });
        }
      }
    }

    // Update basic details
    if (update_details === "basic_details" || !update_details) {
      if (first_name && first_name.trim() !== "") {
        updateObject["basic_details.first_name"] = first_name.trim();
      }
      if (last_name && last_name.trim() !== "") {
        updateObject["basic_details.last_name"] = last_name.trim();
      }
      if (email && email.trim() !== "") {
        // Check if email is already taken by another user
        const existingUser = await User.findOne({
          "basic_details.email": email.trim().toLowerCase(),
          _id: { $ne: user._id }
        });
        if (existingUser) {
          return res.status(409).json({
            status: false,
            error_type: "email",
            message: ERROR_MESSAGES.EMAIL_ALREADY_REGISTERED,
          });
        }
        updateObject["basic_details.email"] = email.trim().toLowerCase();
        updateObject["basic_details.is_email_verified"] = false; // Reset verification status
      }
      if (phone_number && phone_number.trim() !== "") {
        // Check if phone is already taken by another user
        const existingUser = await User.findOne({
          "basic_details.phone_number": phone_number.trim(),
          _id: { $ne: user._id }
        });
        if (existingUser) {
          return res.status(409).json({
            status: false,
            error_type: "phone",
            message: ERROR_MESSAGES.PHONE_ALREADY_REGISTERED,
          });
        }
        updateObject["basic_details.phone_number"] = phone_number.trim();
        updateObject["basic_details.phone_number_verified"] = false; // Reset verification status
      }
      if (occupation && occupation.trim() !== "") {
        updateObject["basic_details.occupation"] = occupation.trim();
      }
      if (profileImageUrl) {
        updateObject["basic_details.profile_pic_url"] = profileImageUrl;
      }
    }

    // Update public details
    if (update_details === "public_details" || !update_details) {
      if (nick_name && nick_name.trim() !== "") {
        updateObject["public_details.nick_name"] = nick_name.trim();
      }
      if (address && address.trim() !== "") {
        updateObject["public_details.address"] = address.trim();
      }
      if (age && age !== "") {
        const ageNumber = parseInt(age);
        if (!isNaN(ageNumber) && ageNumber > 0 && ageNumber < 150) {
          updateObject["public_details.age"] = ageNumber;
        }
      }
      if (gender && gender.trim() !== "") {
        if (["male", "female", "other", ""].includes(gender.trim())) {
          updateObject["public_details.gender"] = gender.trim();
        }
      }
      if (publicImageUrl) {
        updateObject["public_details.public_pic_url"] = publicImageUrl;
      }
    }

    // Update profile completion percentage
    const profileCompletion = calculateProfileCompletion(user, updateObject);
    updateObject["basic_details.profile_completion_percent"] = profileCompletion;

    // Update the user
    const updatedUser = await User.findByIdAndUpdate(
      user._id,
      { $set: updateObject },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(500).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.SERVER_ISSUE,
      });
    }

    // Prepare response data
    const responseData = {
      basic_details: {
        profile_pic_url: updatedUser.basic_details.profile_pic_url || "",
        first_name: updatedUser.basic_details.first_name || "",
        last_name: updatedUser.basic_details.last_name || "",
        phone_number: updatedUser.basic_details.phone_number || "",
        phone_number_verified: updatedUser.basic_details.phone_number_verified || false,
        is_phone_number_primary: updatedUser.basic_details.is_phone_number_primary || false,
        email: updatedUser.basic_details.email || "",
        is_email_verified: updatedUser.basic_details.is_email_verified || false,
        is_email_primary: updatedUser.basic_details.is_email_primary || false,
        password: "", // Never return password
        occupation: updatedUser.basic_details.occupation || "",
        profile_completion_percent: updatedUser.basic_details.profile_completion_percent || 0,
      },
      public_details: {
        public_pic_url: updatedUser.public_details?.public_pic_url || "",
        nick_name: updatedUser.public_details?.nick_name || "",
        address: updatedUser.public_details?.address || "",
        age: updatedUser.public_details?.age || 0,
        gender: updatedUser.public_details?.gender || "",
      },
    };

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.USER_UPDATED_SUCCESSFULLY,
      user: responseData,
    });

  } catch (error) {
    console.error("Error in updateUser:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Calculate profile completion percentage
 * @param {Object} user - Current user object
 * @param {Object} updateObject - Object containing updates
 * @returns {number} - Profile completion percentage
 */
const calculateProfileCompletion = (user, updateObject) => {
  const basicFields = [
    "first_name",
    "last_name",
    "phone_number",
    "email",
    "occupation",
    "profile_pic_url",
  ];

  const publicFields = [
    "nick_name",
    "address",
    "age",
    "gender",
    "public_pic_url",
  ];

  let completedFields = 0;
  const totalFields = basicFields.length + publicFields.length;

  // Check basic details
  basicFields.forEach((field) => {
    const value = updateObject[`basic_details.${field}`] || user.basic_details[field];
    if (value && value.toString().trim() !== "") {
      completedFields++;
    }
  });

  // Check public details
  publicFields.forEach((field) => {
    const value = updateObject[`public_details.${field}`] || user.public_details?.[field];
    if (value && value.toString().trim() !== "") {
      completedFields++;
    }
  });

  return Math.round((completedFields / totalFields) * 100);
};

/**
 * Get user details
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getUserDetails = async (req, res) => {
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

    // Prepare response data
    const responseData = {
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
        profile_completion_percent: user.basic_details.profile_completion_percent || 0,
      },
      public_details: {
        public_pic_url: user.public_details?.public_pic_url || "",
        nick_name: user.public_details?.nick_name || "",
        address: user.public_details?.address || "",
        age: user.public_details?.age || 0,
        gender: user.public_details?.gender || "",
      },
    };

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.USER_DETAILS_RETRIEVED,
      user: responseData,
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

module.exports = {
  updateUser,
  getUserDetails,
};
