const express = require("express");
const router = express.Router();

const {
  getRecruiterJobs,
} = require("../controllers/recruiterController");
const { protect, authorize } = require("../middleware/auth");

router.use(protect, authorize("recruiter"));

router.get("/jobs", getRecruiterJobs);

module.exports = router;
