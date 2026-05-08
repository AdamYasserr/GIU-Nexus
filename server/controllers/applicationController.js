const Application = require("../models/Application");

// GET /api/v1/applications (Admin only)
exports.getAllApplications = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const skip = (page - 1) * limit;

    const total = await Application.countDocuments();

    const applications = await Application.find()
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

exports.getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate({
        path: "job",
        populate: {
          path: "createdBy",
          select: "name email",
        },
      })
      .populate("applicant", "name email");

    res.status(200).json({
      success: true,
      applications,
    });
  } catch (err) {
    next(err);
  }
};