const express = require("express");
const router = express.Router();

const {
  getAllApplications,
  getMyApplications,
  createApplication,
  getApplicantsForJob,
  updateApplicationStatus,
  checkApplication,
} = require("../controllers/applicationController");

const {
  protect,
  authorize,
} = require("../middleware/auth");

// ======================================================
// STUDENT ROUTES
// ======================================================

// Apply to job
router.post(
  "/:jobId",
  protect,
  authorize("student"),
  createApplication
);

// Get logged-in student's applications
router.get(
  "/my",
  protect,
  authorize("student"),
  getMyApplications
);

// Check if student already applied
router.get(
  "/check/:jobId",
  protect,
  authorize("student"),
  checkApplication
);

// ======================================================
// RECRUITER ROUTES
// ======================================================

// Get applicants for specific job
router.get(
  "/job/:jobId",
  protect,
  authorize("recruiter"),
  getApplicantsForJob
);

// Update application status
router.patch(
  "/:id/status",
  protect,
  authorize("recruiter", "admin"),
  updateApplicationStatus
);

// ======================================================
// ADMIN ROUTES
// ======================================================

// Get all applications
router.get(
  "/",
  protect,
  authorize("admin"),
  getAllApplications
);

module.exports = router;