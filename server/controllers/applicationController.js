const Application = require("../models/Application");
const JobPost = require("../models/JobPost");

// ======================================================
// CREATE APPLICATION
// POST /api/applications/:jobId
// ======================================================
exports.createApplication = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { coverLetter } = req.body || {};

    const job = await JobPost.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const existingApplication =
      await Application.findOne({
        user: req.user._id,
        job: jobId,
      });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message:
          "You already applied to this job",
      });
    }

    const application =
      await Application.create({
        user: req.user._id,
        job: jobId,
        coverLetter,
      });

    res.status(201).json({
      success: true,
      message:
        "Application submitted successfully",
      application,
    });
  } catch (err) {
    next(err);
  }
};

// ======================================================
// GET MY APPLICATIONS
// GET /api/applications/my
// ======================================================
exports.getMyApplications = async (
  req,
  res,
  next
) => {
  try {
    const applications =
      await Application.find({
        user: req.user._id,
      })
        .populate({
          path: "job",
          populate: {
            path: "createdBy",
            select: "name email",
          },
        })
        .populate("user", "name email")
        .sort({ appliedAt: -1 });

    res.status(200).json({
      success: true,
      applications,
    });
  } catch (err) {
    next(err);
  }
};

// ======================================================
// GET ALL APPLICATIONS (ADMIN)
// ======================================================
exports.getAllApplications = async (
  req,
  res,
  next
) => {
  try {
    const { page = 1, limit = 20 } =
      req.query;

    const skip = (page - 1) * limit;

    const total =
      await Application.countDocuments();

    const applications =
      await Application.find()
        .populate("user", "name email")
        .populate("job", "title company")
        .skip(skip)
        .limit(Number(limit));

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      applications,
    });
  } catch (err) {
    next(err);
  }
};

// ======================================================
// GET APPLICANTS FOR JOB
// GET /api/applications/job/:jobId
// ======================================================
exports.getApplicantsForJob = async (
  req,
  res,
  next
) => {
  try {
    const { jobId } = req.params;

    const job = await JobPost.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    if (
      req.user.role === "recruiter" &&
      job.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view applicants for this job",
      });
    }

    const applications =
      await Application.find({
        job: jobId,
      })
        .populate(
          "user",
          "name email skills"
        )
        .populate("job", "title company location category status")
        .sort({ appliedAt: -1 });

    res.status(200).json({
      success: true,
      applications,
    });
  } catch (err) {
    next(err);
  }
};

// ======================================================
// UPDATE APPLICATION STATUS
// PATCH /api/applications/:id/status
// ======================================================
exports.updateApplicationStatus =
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const allowedStatuses = [
        "pending",
        "reviewed",
        "shortlisted",
        "accepted",
        "rejected",
      ];

      if (
        !allowedStatuses.includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid status",
        });
      }

      const application =
        await Application.findById(id).populate("job", "createdBy");

      if (!application) {
        return res.status(404).json({
          success: false,
          message:
            "Application not found",
        });
      }

      if (
        req.user.role === "recruiter" &&
        application.job?.createdBy?.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to update this application",
        });
      }

      application.status = status;

      await application.save();

      res.status(200).json({
        success: true,
        message:
          "Application status updated",
        application,
      });
    } catch (err) {
      next(err);
    }
  };

// ======================================================
// CHECK APPLICATION
// GET /api/applications/check/:jobId
// ======================================================
exports.checkApplication = async (
  req,
  res,
  next
) => {
  try {
    const { jobId } = req.params;

    const existingApplication =
      await Application.findOne({
        user: req.user._id,
        job: jobId,
      });

    res.status(200).json({
      success: true,
      applied: !!existingApplication,
    });
  } catch (err) {
    next(err);
  }
};
