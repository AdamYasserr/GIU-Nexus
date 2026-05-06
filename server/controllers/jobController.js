exports.getRecommendedJobs = async (req, res, next) => {
  try {
    const user = req.user;

    const userSkills = user.skills;

    if (!userSkills || userSkills.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No skills found for user",
      });
    }

    const jobs = await JobPost.find({
      status: "open",
      requirements: { $in: userSkills },
    });

    res.status(200).json({
      success: true,
      jobs,
    });

  } catch (err) {
    next(err);
  }
};