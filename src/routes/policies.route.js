const express = require("express");
const router = express.Router();
const {
  getPolicies,
  updatePolicyStatus,
  getPolicyStatus,
} = require("../controllers/policiesController.js");

// Get Policies - Fetch the latest policies and company details pages
router.get("/get-policies", getPolicies);

// Update Policy Status - Update the status of a specific policy (Admin only)
router.put("/update-policy", updatePolicyStatus);

// Get Policy Status - Get the status of a specific policy
router.get("/policy/:policyName", getPolicyStatus);

module.exports = router;
