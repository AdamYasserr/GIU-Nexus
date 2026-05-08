const express = require("express");
const router = express.Router();

const { saveJob, getSavedJobs, getMyJobs } = require("../controllers/jobController");
const { protect, authorize } = require("../middleware/auth");

// GET /api/v1/jobs/saved  – all saved jobs for the logged-in job seeker
router.get("/saved", protect, authorize("jobSeeker"), getSavedJobs);
router.get("/my", protect, getMyJobs);

// POST /api/v1/jobs/:id/save  – toggle save / unsave a job
router.post("/:id/save", protect, authorize("jobSeeker"), saveJob);

module.exports = router;
