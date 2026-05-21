const crypto = require("crypto");
const User = require("../models/User");
const sendEmail = require("../services/emailService");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// REGISTER
exports.register = async (req, res) => {
  console.log("REGISTER HIT");

  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    // Create user
    // status will use schema default automatically
    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    // Response
    res.status(201).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
      token: generateToken(user._id),
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {

    const { email, password } = req.body;

    // VALIDATE INPUTS
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide email and password",
      });
    }

    // IMPORTANT:
    // SELECT PASSWORD
    const user = await User.findOne({
      email,
    }).select("+password");

    // CHECK USER EXISTS
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // CHECK PASSWORD
    const isMatch =
      await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // SUCCESS
    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
      token: generateToken(user._id),
    });

  } catch (error) {

    console.log("LOGIN ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//logout
exports.logout = async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Logged out successfully"
  });
};

//FORGOT PASSWORD
exports.forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    // Always return success to avoid email enumeration
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "Password reset email sent"
      });
    }

    // Generate raw token
    const resetToken = crypto.randomBytes(20).toString("hex");

    // Hash token
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Save hashed token in DB
    user.resetPasswordToken = hashedToken;

    // 10 minutes expiry
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    await user.save();

    // Create reset URL
    const resetUrl = `${process.env.CLIENT_URL}/api/auth/reset-password/${resetToken}`;

    const message = `
You requested a password reset.

Send a PATCH request to:

${resetUrl}

This token expires in 10 minutes.
`;

    await sendEmail({
      email: user.email,
      subject: "Password Reset",
      message
    });

    res.status(200).json({
      success: true,
      message: "Password reset email sent"
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};

// RESET PASSWORD
exports.resetPassword = async (req, res) => {
  try {

    // Hash incoming token
    const hashedToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    // Find matching user
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    // Invalid or expired token
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Token is invalid or has expired"
      });
    }

    // Set new password
    // IMPORTANT:
    // password hashing is handled in User model pre-save middleware
    user.password = req.body.password;

    // Clear reset fields
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    // Save updated user
    await user.save();

    // Generate fresh JWT
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRE
      }
    );

    res.status(200).json({
      success: true,
      message: "Password reset successful",
      token,
      user
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};