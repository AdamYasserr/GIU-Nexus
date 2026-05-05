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
