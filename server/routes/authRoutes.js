const express = require("express");
const router = express.Router();

const { register, login } = require("../controllers/authController");
const {
  logout,
  forgotPassword,
  resetPassword
} = require("../controllers/authController");

const { protect } = require("../middleware/auth");

router.post("/register", register);
router.post("/login", login);

console.log("AUTH ROUTES LOADED");
router.post("/logout", protect, logout);

router.post("/forgot-password", forgotPassword);

router.patch("/reset-password/:token", resetPassword);

module.exports = router;
