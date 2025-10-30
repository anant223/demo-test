const User = require("../models/User");
const { SUCCESS_MESSAGES, ERROR_MESSAGES } = require("../../constants");
const crypto = require("crypto");

/**
 * Addressbook Controller
 * Handles CRUD operations for user address book
 */

/**
 * Generate unique address ID
 * @returns {string} - Unique address ID
 */
const generateAddressId = () => {
  return "ADDR" + crypto.randomBytes(4).toString('hex').toUpperCase();
};

/**
 * Manage user address book (add, edit, delete)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const manageAddressBook = async (req, res) => {
  try {
    const {
      user_id,
      hit_type,
      address_id,
      name,
      contact_no,
      house_no_building,
      street_name,
      area,
      city,
      state,
      pincode,
      default_status
    } = req.body;

    // Validate required fields
    if (!user_id || !hit_type) {
      return res.status(400).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Validate hit_type
    if (!["add", "edit", "delete"].includes(hit_type)) {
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

    // Initialize address_book array if it doesn't exist
    if (!user.address_book) {
      user.address_book = [];
    }

    let responseMessage = "";

    switch (hit_type) {
      case "add":
        // Validate required fields for add
        if (!name || !contact_no || !house_no_building || !street_name || !area || !city || !state || !pincode) {
          return res.status(400).json({
            status: false,
            error_type: "other",
            message: ERROR_MESSAGES.INVALID_PARAMETER,
          });
        }

        // Generate new address ID
        const newAddressId = generateAddressId();
        
        // Handle default status
        let isDefault = false;
        if (default_status === "true" || default_status === true) {
          // Unset current default address
          user.address_book.forEach(address => {
            address.default = false;
          });
          isDefault = true;
        }

        // Create new address
        const newAddress = {
          address_id: newAddressId,
          name: name.trim(),
          contact_no: contact_no.toString().trim(),
          house_no_or_building: house_no_building.trim(),
          road_or_area: street_name.trim(),
          area: area.trim(),
          city: city.trim(),
          state: state.trim(),
          pincode: pincode.toString().trim(),
          default: isDefault,
          created_at: new Date(),
          updated_at: new Date()
        };

        // Add address to user's address book
        user.address_book.push(newAddress);
        await user.save();

        responseMessage = SUCCESS_MESSAGES.ADDRESS_ADDED_SUCCESSFULLY;
        break;

      case "edit":
        // Validate address_id for edit
        if (!address_id) {
          return res.status(400).json({
            status: false,
            error_type: "other",
            message: ERROR_MESSAGES.INVALID_PARAMETER,
          });
        }

        // Find existing address
        const existingAddressIndex = user.address_book.findIndex(
          address => address.address_id === address_id
        );

        if (existingAddressIndex === -1) {
          return res.status(404).json({
            status: false,
            error_type: "invalid_address",
            message: ERROR_MESSAGES.ADDRESS_NOT_FOUND,
          });
        }

        const existingAddress = user.address_book[existingAddressIndex];
        
        // Update fields if provided
        if (name && name.trim() !== "") {
          existingAddress.name = name.trim();
        }
        if (contact_no !== undefined && contact_no !== "") {
          existingAddress.contact_no = contact_no.toString().trim();
        }
        if (house_no_building && house_no_building.trim() !== "") {
          existingAddress.house_no_or_building = house_no_building.trim();
        }
        if (street_name && street_name.trim() !== "") {
          existingAddress.road_or_area = street_name.trim();
        }
        if (area && area.trim() !== "") {
          existingAddress.area = area.trim();
        }
        if (city && city.trim() !== "") {
          existingAddress.city = city.trim();
        }
        if (state && state.trim() !== "") {
          existingAddress.state = state.trim();
        }
        if (pincode !== undefined && pincode !== "") {
          existingAddress.pincode = pincode.toString().trim();
        }

        // Handle default status
        if (default_status === "true" || default_status === true) {
          // Unset current default address
          user.address_book.forEach(address => {
            address.default = false;
          });
          existingAddress.default = true;
        } else if (default_status === "false" || default_status === false) {
          existingAddress.default = false;
        }

        existingAddress.updated_at = new Date();

        // Update the address in the array
        user.address_book[existingAddressIndex] = existingAddress;
        await user.save();

        if (default_status === "true" || default_status === true) {
          responseMessage = SUCCESS_MESSAGES.DEFAULT_ADDRESS_UPDATED;
        } else {
          responseMessage = SUCCESS_MESSAGES.ADDRESS_UPDATED_SUCCESSFULLY;
        }
        break;

      case "delete":
        // Validate address_id for delete
        if (!address_id) {
          return res.status(400).json({
            status: false,
            error_type: "other",
            message: ERROR_MESSAGES.INVALID_PARAMETER,
          });
        }

        // Find existing address
        const addressToDeleteIndex = user.address_book.findIndex(
          address => address.address_id === address_id
        );

        if (addressToDeleteIndex === -1) {
          return res.status(404).json({
            status: false,
            error_type: "invalid_address",
            message: ERROR_MESSAGES.ADDRESS_NOT_FOUND,
          });
        }

        // Remove address from array
        user.address_book.splice(addressToDeleteIndex, 1);
        await user.save();

        responseMessage = SUCCESS_MESSAGES.ADDRESS_DELETED_SUCCESSFULLY;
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
      message: responseMessage,
    });

  } catch (error) {
    console.error("Error in manageAddressBook:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get all addresses for a user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getAddressBook = async (req, res) => {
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

    // Get address book
    const addressBook = user.address_book || [];

    // Format response data
    const addressesData = addressBook.map(address => ({
      address_id: address.address_id,
      name: address.name,
      contact_no: address.contact_no,
      house_no_or_building: address.house_no_or_building,
      road_or_area: address.road_or_area,
      area: address.area,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      default_status: address.default,
      created_at: address.created_at,
      updated_at: address.updated_at
    }));

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.ADDRESS_BOOK_RETRIEVED,
      data: {
        addresses: addressesData,
        total_addresses: addressesData.length
      }
    });

  } catch (error) {
    console.error("Error in getAddressBook:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

/**
 * Get specific address
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getAddress = async (req, res) => {
  try {
    const { user_id, address_id } = req.params;

    if (!user_id || !address_id) {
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

    // Find specific address
    const address = user.address_book?.find(
      address => address.address_id === address_id
    );

    if (!address) {
      return res.status(404).json({
        status: false,
        error_type: "invalid_address",
        message: ERROR_MESSAGES.ADDRESS_NOT_FOUND,
      });
    }

    // Format response data
    const addressData = {
      address_id: address.address_id,
      name: address.name,
      contact_no: address.contact_no,
      house_no_or_building: address.house_no_or_building,
      road_or_area: address.road_or_area,
      area: address.area,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      default_status: address.default,
      created_at: address.created_at,
      updated_at: address.updated_at
    };

    return res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.ADDRESS_RETRIEVED,
      data: addressData
    });

  } catch (error) {
    console.error("Error in getAddress:", error);
    return res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.SERVER_ISSUE,
    });
  }
};

module.exports = {
  manageAddressBook,
  getAddressBook,
  getAddress,
};
