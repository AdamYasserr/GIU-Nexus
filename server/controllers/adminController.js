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

exports.getAdminUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      total: users.length,
      users,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to load users",
      error: process.env.NODE_ENV === "production" ? undefined : error.message,
    });
  }
};

exports.getAdminJobs = async (req, res) => {
  try {
    const jobs = await JobPost.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .lean();

    const applicantCounts = await Application.aggregate([
      { $group: { _id: "$job", count: { $sum: 1 } } },
    ]);

    const countMap = applicantCounts.reduce((acc, item) => {
      acc[item._id.toString()] = item.count;
      return acc;
    }, {});

    return res.status(200).json({
      success: true,
      total: jobs.length,
      jobs: jobs.map((job) => ({
        ...job,
        applicantsCount: countMap[job._id.toString()] || 0,
      })),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to load jobs",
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

exports.deleteAdminJob = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job id",
      });
    }

    const job = await JobPost.findById(id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    await Promise.all([
      Application.deleteMany({ job: id }),
      job.deleteOne(),
    ]);

    return res.status(200).json({
      success: true,
      message: "Job deleted",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete job",
      error: process.env.NODE_ENV === "production" ? undefined : error.message,
    });
  }
};
