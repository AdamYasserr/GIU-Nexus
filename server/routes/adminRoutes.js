const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getRecruiters,
  updateRecruiterStatus,
  deleteAdminUser,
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

router.patch(
  "/recruiters/:id/status",
  updateRecruiterStatus
);

router.delete(
  "/users/:id",
  deleteAdminUser
);

module.exports = router;
