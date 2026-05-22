const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getAdminUsers,
  getAdminJobs,
  getRecruiters,
  updateRecruiterStatus,
  deleteAdminUser,
  deleteAdminJob,
} = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/auth");

router.use(protect, authorize("admin"));

router.get(
  "/dashboard",
  getDashboardStats
);

router.get(
  "/recruiters",
  getRecruiters
);

router.get(
  "/users",
  getAdminUsers
);

router.get(
  "/jobs",
  getAdminJobs
);

router.patch(
  "/recruiters/:id/status",
  updateRecruiterStatus
);

router.delete(
  "/users/:id",
  deleteAdminUser
);

router.delete(
  "/jobs/:id",
  deleteAdminJob
);

module.exports = router;
