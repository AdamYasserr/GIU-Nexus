const mongoose = require("mongoose");
const Application = require("../models/Application");
const JobPost = require("../models/JobPost");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const isRecruiterOwner = (job, userId) =>
  job?.createdBy?.toString() === userId?.toString();

exports.getRecruiterJobs = async (req, res) => {
  try {
    const jobs = await JobPost.find({ createdBy: req.user._id })
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to load recruiter jobs",
    });
  }
};

exports.getRecruiterJobApplicants = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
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

    if (!isRecruiterOwner(job, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view applicants for this job",
      });
    }

    const applications = await Application.find({ job: id })
      .populate("user", "name email skills profilePicture location phone education experience")
      .populate("job", "title company location category status")
      .sort({ appliedAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to load job applicants",
    });
  }
};

exports.deleteRecruiterJob = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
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

    if (!isRecruiterOwner(job, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this job",
      });
    }

    await Promise.all([
      Application.deleteMany({ job: id }),
      job.deleteOne(),
    ]);

    return res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete job",
    });
  }
};
