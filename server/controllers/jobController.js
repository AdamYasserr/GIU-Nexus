const JobPost = require('../models/JobPost');

exports.getRecommendedJobs = async (req, res, next) => {
  try {
    // 1. Get logged-in user
    const user = req.user;

    // 2. Get user skills
    const userSkills = user.skills;

    if (!userSkills || userSkills.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No skills found for user"
      });
    }

    // 3. Find matching jobs
    const jobs = await JobPost.find({
      status: "open",
      requirements: { $in: userSkills }
    });

    // 4. Return jobs
    res.status(200).json({
      success: true,
      jobs
    });

  } catch (err) {
    next(err);
  }
};

exports.getMyJobs = async (req, res, next) => {
  try {
    const jobs = await JobPost.find({ createdBy: req.user._id })
      .populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      jobs
    });
  } catch (err) {
    next(err);
  }
};

exports.getSavedJobs = async (req, res, next) => {
  res.status(501).json({
    success: false,
    message: "getSavedJobs is not implemented yet",
  });
};

exports.saveJob = async (req, res, next) => {
  res.status(501).json({
    success: false,
    message: "saveJob is not implemented yet",
  });
};
