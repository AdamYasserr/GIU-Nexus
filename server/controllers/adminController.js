const User = require("../models/User");
const JobPost = require("../models/JobPost");
const Application = require("../models/Application");
const mongoose = require("mongoose");

const RECRUITER_STATUSES = ["pending", "approved", "rejected", "suspended"];

const formatRecruiter = (recruiter) => ({
  _id: recruiter._id,
  name: recruiter.name,
  email: recruiter.email,
  role: recruiter.role,
  status: recruiter.status,
  company:
    recruiter.company ||
    recruiter.companyName ||
    recruiter.organization ||
    recruiter.experience?.find((item) => item.company)?.company ||
    "",
  createdAt: recruiter.createdAt,
  updatedAt: recruiter.updatedAt,
});

exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalRecruiters,
      totalStudents,
      totalJobs,
      totalApplications,
      pendingRecruiters,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "recruiter" }),
      User.countDocuments({ role: "student" }),
      JobPost.countDocuments(),
      Application.countDocuments(),
      User.countDocuments({ role: "recruiter", status: "pending" }),
    ]);

    return res.status(200).json({
      success: true,
      totalUsers,
      totalRecruiters,
      totalStudents,
      totalJobs,
      totalApplications,
      pendingRecruiters,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to load admin dashboard statistics",
      error: process.env.NODE_ENV === "production" ? undefined : error.message,
    });
  }
};

exports.getRecruiters = async (req, res) => {
  try {
    const recruiters = await User.find({ role: "recruiter" })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      total: recruiters.length,
      recruiters: recruiters.map(formatRecruiter),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to load recruiters",
      error: process.env.NODE_ENV === "production" ? undefined : error.message,
    });
  }
};

exports.updateRecruiterStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid recruiter id",
      });
    }

    if (!RECRUITER_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed statuses: ${RECRUITER_STATUSES.join(", ")}`,
      });
    }

    const recruiter = await User.findOne({ _id: id, role: "recruiter" }).select("-password");

    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: "Recruiter not found",
      });
    }

    recruiter.status = status;
    await recruiter.save();

    return res.status(200).json({
      success: true,
      message: "Recruiter status updated",
      recruiter: formatRecruiter(recruiter.toObject()),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update recruiter status",
      error: process.env.NODE_ENV === "production" ? undefined : error.message,
    });
  }
};

exports.deleteAdminUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user id",
      });
    }

    if (req.user?._id?.toString() === id) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await user.deleteOne();

    return res.status(200).json({
      success: true,
      message: "User deleted",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete user",
      error: process.env.NODE_ENV === "production" ? undefined : error.message,
    });
  }
};
