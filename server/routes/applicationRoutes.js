const express = require("express");
const router = express.Router();

const { getAllApplications, getMyApplications } = require("../controllers/applicationController");
const { protect, authorize } = require("../middleware/auth");

// Admin only: get all applications
router.get("/", protect, authorize("admin"), getAllApplications);
router.get("/my", protect, getMyApplications);

module.exports = router;