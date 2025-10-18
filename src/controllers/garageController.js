const User = require("../models/User");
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

    // Find user by ID
    const user = await User.findById(user_id);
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

    // Fetch vehicle data from RTO API
    let rtoData;
    try {
      // Mock RTO API call - In production, replace with actual RTO API
      rtoData = await fetchVehicleDataFromRTO(vehicle_number);
    } catch (rtoError) {
      console.error("RTO API Error:", rtoError);
      return res.status(500).json({
        status: false,
        message: ERROR_MESSAGES.RTO_API_FAILED,
      });
    }

    // Transform RTO data to our vehicle schema
    const vehicleData = transformRTODataToVehicleSchema(rtoData, vehicle_number);

    // Add vehicle to user's garage
    user.garage.vehicles.push(vehicleData);
    await user.save();

    // Return success response with RTO data
    res.status(200).json({
      status: true,
      message: SUCCESS_MESSAGES.VEHICLE_ADDED_SUCCESSFULLY,
      data: {
        result: rtoData,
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
 * Fetch vehicle data from RTO API (Mock implementation)
 * In production, replace with actual RTO API integration
 */
const fetchVehicleDataFromRTO = async (vehicleNumber) => {
  try {
    // Mock RTO API response - Replace with actual API call
    // const response = await axios.get(`https://rto-api.example.com/vehicle/${vehicleNumber}`);
    
    // For now, return mock data based on the provided example
    const mockRTOData = {
      registration: {
        number: vehicleNumber,
        authority: "RTO Hyderabad",
        date: "08-May-2015",
        expiryDate: "07-May-2030",
        owner: {
          name: "Rajesh Kumar",
          fatherName: "Suresh Kumar",
          mobileNumber: "9876543210",
          presentAddress: "12-3-45, Banjara Hills, Hyderabad, Telangana, 500034",
          permanentAddress: "45-6-789, MG Road, Vijayawada, Andhra Pradesh, 520001",
        },
        status: {
          active: false,
          updatedOn: "08-Apr-2025",
        },
        ownerCount: 1,
      },
      vehicle: {
        class: "Car",
        manufacturer: "Maruti Suzuki",
        model: "Swift VXI",
        color: "Red",
        fuelType: "Petrol",
        normsType: "BS4",
        chassis: "MA3EXX12345678908",
        engine: "K12MN1234560",
        manufacturingYear: "2015",
        cubicCapacity: "1197",
        grossWeight: "1500",
        unladenWeight: 960,
        wheelbase: 2430,
        cylinders: 4,
        seatCapacity: 5,
        bodyType: "Saloon Car",
        vehicleSleeperCapacity: "0",
        vehicleStandingCapacity: 0,
        category: "LMV",
        isCommercial: true,
      },
      insurance: {
        company: "ICICI Lombard",
        expiryDate: "05-May-2025",
        policyNumber: "9123456789010",
      },
      pollutionControl: {
        certificateNumber: "APPC1234567892",
        validUpto: "06-Sep-2024",
      },
      permit: {
        issuedDate: "10-May-2015",
        number: "PERM123456",
        type: "National",
        validFrom: "10-May-2015",
        validUpto: "09-May-2020",
      },
      blacklist: {
        status: "Clear",
        details: [],
      },
      nationalPermit: {
        number: "NP987654321",
        validUpto: "09-May-2025",
        issuedBy: "RTO Hyderabad",
      },
      nonUseStatus: {
        status: null,
        from: null,
        to: null,
      },
      finance: {
        isFinanced: true,
        rcFinancer: "HDFC Bank Ltd",
      },
      additionalFlags: {
        partialData: false,
        dbResult: false,
        mmvResponse: null,
      },
    };

    return mockRTOData;
  } catch (error) {
    console.error("RTO API fetch error:", error);
    throw new Error("Failed to fetch vehicle data from RTO");
  }
};

/**
 * Transform RTO data to our vehicle schema format
 */
const transformRTODataToVehicleSchema = (rtoData, vehicleNumber) => {
  const vehicleId = `vehicle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  return {
    vehicle_id: vehicleId,
    vehicle_info: {
      owner_name: rtoData.registration.owner.name,
      vehicle_number: vehicleNumber,
      vehicle_name: `${rtoData.vehicle.manufacturer} ${rtoData.vehicle.model}`,
      registration_date: new Date(rtoData.registration.date),
      ownership_details: rtoData.registration.ownerCount === 1 ? "First Owner" : `Owner ${rtoData.registration.ownerCount}`,
      financer_name: rtoData.finance.isFinanced ? rtoData.finance.rcFinancer : "",
      registered_rto: rtoData.registration.authority,
      makers_model: rtoData.vehicle.model,
      makers_name: rtoData.vehicle.manufacturer,
      vehicle_class: rtoData.vehicle.class,
      fuel_type: rtoData.vehicle.fuelType,
      fuel_norms: rtoData.vehicle.normsType,
      engine: rtoData.vehicle.engine,
      chassis_number: rtoData.vehicle.chassis,
      insurer_name: rtoData.insurance.company,
      insurance_type: "Comprehensive", // Default, can be enhanced
      insurance_expiry: new Date(rtoData.insurance.expiryDate),
      insurance_renewed_date: new Date(rtoData.insurance.expiryDate), // Same as expiry for now
      vehicle_age: new Date().getFullYear() - parseInt(rtoData.vehicle.manufacturingYear),
      fitness_upto: new Date(rtoData.registration.expiryDate),
      pollution_renew_date: new Date(rtoData.pollutionControl.validUpto),
      pollution_expiry: new Date(rtoData.pollutionControl.validUpto),
      color: rtoData.vehicle.color,
      unloaded_weight: rtoData.vehicle.unladenWeight.toString(),
      rc_status: rtoData.registration.status.active ? "Active" : "Inactive",
      insurance_policy_number: rtoData.insurance.policyNumber,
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
        {
          doc_name: "Pollution Certificate",
          doc_number: rtoData.pollutionControl.certificateNumber,
          doc_url: "",
        },
        {
          doc_name: "Permit",
          doc_number: rtoData.permit.number,
          doc_url: "",
        },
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

    const user = await User.findById(user_id);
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

    // Find user by ID
    const user = await User.findById(user_id);
    if (!user) {
      return res.status(404).json({
        status: false,
        error_type: "userId",
        message: ERROR_MESSAGES.USER_NOT_FOUND,
      });
    }

    // Check if user has garage and vehicles
    if (!user.garage || !user.garage.vehicles || user.garage.vehicles.length === 0) {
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
