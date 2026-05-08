const express = require("express");
const router = express.Router();

const {
  getUsers,
  getUserById,
  deleteUser,
  updateUserStatus,
} = require("../controllers/userController");

const { protect, authorize } = require("../middleware/auth");

// Admin only routes
router.get("/", protect, authorize("admin"), getUsers);

router.get("/:id", protect, authorize("admin"), getUserById);

router.delete("/:id", protect, authorize("admin"), deleteUser);

// Update recruiter/user status
router.patch(
  "/:id/status",
  protect,
  authorize("admin"),
  updateUserStatus
);

module.exports = router;
