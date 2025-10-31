const User = require("../models/User");
const RTOVehiclesStorage = require("../models/RTOVehiclesStorage");
const axios = require("axios");
const { SUCCESS_MESSAGES, ERROR_MESSAGES } = require("../../constants");

/**
 * Add Vehicle to Garage - Fetch vehicle data from RTO and save to user's garage
 * POST /api/v1/garage/add-vehicle
 */
const addVehicle = async (req, res) => {
  try {
    const { user_id, vehicle_number } = req.body;

    // Validate input parameters
    if (!user_id || !vehicle_number) {
      return res.status(400).json({
        status: false,
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Validate vehicle number format (basic validation)
    const vehicleNumberRegex = /^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{4}$/;
    if (!vehicleNumberRegex.test(vehicle_number)) {
      return res.status(400).json({
        status: false,
        message: ERROR_MESSAGES.INVALID_VEHICLE_NUMBER,
      });
    }

    // Find user by email or phone number
    let user;
    // Check if user_id is an email (contains @) or phone number
    if (user_id.includes("@")) {
      // Search by email
      user = await User.findOne({
        "basic_details.email": user_id.toLowerCase(),
      });
    } else {
      // Search by phone number
      user = await User.findOne({ "basic_details.phone_number": user_id });
    }
    if (!user) {
      return res.status(404).json({
        status: false,
        message: ERROR_MESSAGES.USER_NOT_FOUND,
      });
    }

    // Check if user has garage, if not initialize it
    if (!user.garage) {
      user.garage = {
        security_code: "",
        vehicles: [],
      };
    }

    // Check if vehicle already exists in user's garage
    const existingVehicle = user.garage.vehicles.find(
      (vehicle) => vehicle.vehicle_info.vehicle_number === vehicle_number
    );

    if (existingVehicle) {
      return res.status(400).json({
        status: false,
        message: ERROR_MESSAGES.VEHICLE_ALREADY_EXISTS,
      });
    }

    // Check if vehicle data exists in RTOVehiclesStorage cache
    let rtoData;
    let dataSource = "cache"; // Track where data came from

    const cachedVehicle = await RTOVehiclesStorage.findByVehicleNumber(
      vehicle_number
    );
    console.log("cachedVehicle", cachedVehicle);

    if (cachedVehicle) {
      // Vehicle found in cache - use cached data
      console.log(
        `✅ Vehicle ${vehicle_number} found in cache - using cached data`
      );
      rtoData = cachedVehicle.rto_data;
      // Update last used timestamp and usage count
      await cachedVehicle.updateLastUsed();
    } else {
      // Vehicle not in cache - fetch from RTO API
      console.log(
        `🔄 Vehicle ${vehicle_number} not in cache - fetching from RTO API`
      );
      dataSource = "rto_api";
      try {
        rtoData = await fetchVehicleDataFromRTO(vehicle_number);
        console.log("rtoData", rtoData);
        // Save to cache for future use
        await RTOVehiclesStorage.saveVehicleData(vehicle_number, rtoData);
        console.log(
          `💾 Vehicle ${vehicle_number} data saved to cache for future use`
        );
      } catch (rtoError) {
        console.error("RTO API Error:", rtoError);
        return res.status(404).json({
          status: false,
          message: rtoError.message || ERROR_MESSAGES.RTO_API_FAILED,
        });
      }
    }

    // Transform RTO data to our vehicle schema
    const vehicleData = transformRTODataToVehicleSchema(
      rtoData,
      vehicle_number
    );

    // Add vehicle to user's garage
    user.garage.vehicles.push(vehicleData);
    await user.save();

    // Return success response with RTO data
    res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.VEHICLE_ADDED_SUCCESSFULLY,
      data: {
        result: rtoData,
        data_source: dataSource, // "cache" or "rto_api"
      },
    });
  } catch (error) {
    console.error("Add vehicle error:", error);
    res.status(500).json({
      status: false,
      message: ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
    });
  }
};

/**
 * Fetch vehicle data from RTO API
 * Makes actual API call to RTO service
 */
const fetchVehicleDataFromRTO = async (vehicleNumber) => {
  try {
    // Get environment variables
    const rtoApiUrl = process.env.RTO_API_URL;
    const rtoAccessToken = process.env.RTO_API_ACCESS_TOKEN;

    // Validate environment variables
    if (!rtoApiUrl || !rtoAccessToken) {
      throw new Error(
        "RTO API configuration missing. Please check RTO_API_URL and RTO_API_ACCESS_TOKEN environment variables."
      );
    }

    // Make API call to RTO service
    const response = await axios.post(
      rtoApiUrl,
      {
        rcNumber: vehicleNumber,
      },
      {
        headers: {
          accessToken: rtoAccessToken,
          "Content-Type": "application/json",
        },
        timeout: 30000, // 30 seconds timeout
      }
    );

    // Check if API call was successful
    if (response.status === 200 && response.data.code === 200) {
      return response.data.result;
    } else if (response.data.code === 404) {
      throw new Error("Vehicle data not found");
    } else {
      throw new Error(
        `RTO API returned error: ${response.data.message || "Unknown error"}`
      );
    }
  } catch (error) {
    console.error("RTO API fetch error:", error);

    // Handle specific error cases
    if (error.response) {
      // API responded with error status
      const statusCode = error.response.status;
      const errorData = error.response.data;

      if (statusCode === 404 || errorData?.code === 404) {
        throw new Error("Vehicle data not found");
      } else if (statusCode === 401) {
        throw new Error("Invalid RTO API access token");
      } else if (statusCode === 429) {
        throw new Error("RTO API rate limit exceeded");
      } else {
        throw new Error(
          `RTO API error: ${errorData?.message || error.message}`
        );
      }
    } else if (error.request) {
      // Network error
      throw new Error("Unable to connect to RTO API service");
    } else {
      // Other errors
      throw new Error(
        `Failed to fetch vehicle data from RTO: ${error.message}`
      );
    }
  }
};

/**
 * Transform RTO data to our vehicle schema format
 */
const transformRTODataToVehicleSchema = (rtoData, vehicleNumber) => {
  const vehicleId = `vehicle_${Date.now()}_${Math.random()
    .toString(36)
    .substr(2, 9)}`;

  // Helper function to safely parse dates
  const parseDate = (dateInput) => {
    // If already a Date object and valid, return it
    if (dateInput instanceof Date) {
      if (isNaN(dateInput.getTime())) {
        return null;
      }
      return dateInput;
    }

    // If null or undefined, return null
    if (!dateInput) return null;

    // Convert to string for validation
    const dateString = String(dateInput).trim();

    // Check for invalid values
    if (
      dateString === "NA" ||
      dateString === "N/A" ||
      dateString === "" ||
      dateString === "null" ||
      dateString === "undefined"
    ) {
      return null;
    }

    try {
      const date = new Date(dateString);
      // Check if date is valid
      if (isNaN(date.getTime())) {
        console.warn(`Invalid date value: ${dateString}`);
        return null;
      }
      return date;
    } catch (error) {
      console.warn(`Failed to parse date: ${dateString}`, error);
      return null;
    }
  };

  // Helper function to safely parse year
  const parseYear = (yearString) => {
    if (!yearString) return new Date().getFullYear();
    try {
      // Handle formats like "4/2016" or "2015"
      const year = yearString.includes("/")
        ? yearString.split("/")[1]
        : yearString;
      return parseInt(year) || new Date().getFullYear();
    } catch (error) {
      console.warn(`Failed to parse year: ${yearString}`);
      return new Date().getFullYear();
    }
  };

  return {
    vehicle_id: vehicleId,
    vehicle_info: {
      owner_name: rtoData.registration?.owner?.name || "N/A",
      vehicle_number: vehicleNumber,
      vehicle_name: `${rtoData.vehicle?.manufacturer || "Unknown"} ${
        rtoData.vehicle?.model || "Model"
      }`,
      registration_date: parseDate(rtoData.registration?.date),
      ownership_details:
        rtoData.registration?.ownerCount === "1" ||
        rtoData.registration?.ownerCount === 1
          ? "First Owner"
          : `Owner ${rtoData.registration?.ownerCount || "Unknown"}`,
      financer_name: rtoData.finance?.isFinanced
        ? rtoData.finance.rcFinancer || ""
        : "",
      registered_rto: rtoData.registration?.authority || "N/A",
      makers_model: rtoData.vehicle?.model || "N/A",
      makers_name: rtoData.vehicle?.manufacturer || "N/A",
      vehicle_class: rtoData.vehicle?.class || "N/A",
      fuel_type: rtoData.vehicle?.fuelType || "N/A",
      fuel_norms: rtoData.vehicle?.normsType || "N/A",
      engine: rtoData.vehicle?.engine || "N/A",
      chassis_number: rtoData.vehicle?.chassis || "N/A",
      insurer_name: rtoData.insurance?.company || "N/A",
      insurance_type: "Comprehensive", // Default, can be enhanced
      insurance_expiry: parseDate(rtoData.insurance?.expiryDate),
      insurance_renewed_date: parseDate(rtoData.insurance?.expiryDate), // Same as expiry for now
      vehicle_age:
        new Date().getFullYear() -
        parseYear(rtoData.vehicle?.manufacturingYear),
      fitness_upto: parseDate(
        rtoData.vehicle?.fitnessUpTo || rtoData.registration?.expiryDate
      ),
      pollution_renew_date: parseDate(rtoData?.pollutionControl?.validUpto),
      pollution_expiry: parseDate(rtoData?.pollutionControl?.validUpto),
      color: rtoData.vehicle?.color || "N/A",
      unloaded_weight: rtoData.vehicle?.unladenWeight?.toString() || "0",
      rc_status: rtoData.registration?.status?.active ? "Active" : "Inactive",
      insurance_policy_number: rtoData.insurance?.policyNumber || "N/A",
    },
    vehicle_documents: {
      insurance: {
        file_url: "", // Can be populated later
      },
      pollution: {
        file_url: "", // Can be populated later
      },
      registration: {
        file_url: "", // Can be populated later
      },
      other_documents: [
        ...(rtoData.pollutionControl?.certificateNumber
          ? [
              {
                doc_name: "Pollution Certificate",
                doc_number: rtoData.pollutionControl.certificateNumber,
                doc_url: "https://placeholder.com/pollution-certificate",
              },
            ]
          : []),
        ...(rtoData.permit?.number
          ? [
              {
                doc_name: "Permit",
                doc_number: rtoData.permit.number,
                doc_url: "https://placeholder.com/permit-document",
              },
            ]
          : []),
      ],
    },
    rto_data: rtoData, // Store complete RTO data for reference
    added_at: new Date(),
    last_updated: new Date(),
  };
};

/**
 * Get User's Garage - Get all vehicles in user's garage
 * GET /api/v1/garage/:user_id
 */
const getGarage = async (req, res) => {
  try {
    const { user_id } = req.params;
    // Find user by email or phone number
    let user;
    // Check if user_id is an email (contains @) or phone number
    if (user_id.includes("@")) {
      // Search by email
      user = await User.findOne({
        "basic_details.email": user_id.toLowerCase(),
      });
    } else {
      // Search by phone number
      user = await User.findOne({ "basic_details.phone_number": user_id });
    }
    if (!user) {
      return res.status(404).json({
        status: false,
        message: ERROR_MESSAGES.USER_NOT_FOUND,
      });
    }

    res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.GARAGE_RETRIEVED_SUCCESSFULLY,
      data: {
        garage: user.garage || { security_code: "", vehicles: [] },
      },
    });
  } catch (error) {
    console.error("Get garage error:", error);
    res.status(500).json({
      status: false,
      message: ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
    });
  }
};

/**
 * Remove Vehicle from Garage - Remove a vehicle from user's garage
 * POST /api/v1/garage/remove-vehicle
 */
const removeVehicle = async (req, res) => {
  try {
    const { user_id, vehicle_number } = req.body;

    // Validate input parameters
    if (!user_id || !vehicle_number) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: ERROR_MESSAGES.INVALID_PARAMETER,
      });
    }

    // Validate vehicle number format (basic validation)
    const vehicleNumberRegex = /^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{4}$/;
    if (!vehicleNumberRegex.test(vehicle_number)) {
      return res.status(400).json({
        status: false,
        error_type: "Invalid parameter",
        message: ERROR_MESSAGES.INVALID_VEHICLE_NUMBER,
      });
    }

    // Find user by email or phone number
    let user;
    // Check if user_id is an email (contains @) or phone number
    if (user_id.includes("@")) {
      // Search by email
      user = await User.findOne({
        "basic_details.email": user_id.toLowerCase(),
      });
    } else {
      // Search by phone number
      user = await User.findOne({ "basic_details.phone_number": user_id });
    }

    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "userId",
        message: ERROR_MESSAGES.USER_NOT_FOUND,
      });
    }

    // Check if user has garage and vehicles
    if (
      !user.garage ||
      !user.garage.vehicles ||
      user.garage.vehicles.length === 0
    ) {
      return res.status(404).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.VEHICLE_NOT_FOUND_IN_GARAGE,
      });
    }

    // Find vehicle in garage
    const vehicleIndex = user.garage.vehicles.findIndex(
      (vehicle) => vehicle.vehicle_info.vehicle_number === vehicle_number
    );

    if (vehicleIndex === -1) {
      return res.status(404).json({
        status: false,
        error_type: "other",
        message: ERROR_MESSAGES.VEHICLE_NOT_FOUND_IN_GARAGE,
      });
    }

    // Remove vehicle from garage
    user.garage.vehicles.splice(vehicleIndex, 1);
    await user.save();

    // Return success response with exact format specified
    res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.VEHICLE_REMOVED_FROM_GARAGE,
      data: {
        vehicle_number: vehicle_number,
      },
    });
  } catch (error) {
    console.error("Remove vehicle error:", error);
    res.status(500).json({
      status: false,
      error_type: "other",
      message: ERROR_MESSAGES.INTERNAL_SERVER_ERROR,
    });
  }
};

module.exports = {
  addVehicle,
  getGarage,
  removeVehicle,
};
