const User = require('../models/User');

exports.saveJob = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id);
    if (!job) return sendError(res, 404, 'Job not found');
    if (job.status !== 'open') return sendError(res, 400, 'Cannot save a closed job');

    const user = await User.findById(req.user._id);
    const alreadySaved = user.savedJobs.some(id => id.toString() === job._id.toString());

    if (alreadySaved) {
      user.savedJobs = user.savedJobs.filter(id => id.toString() !== job._id.toString());
      await user.save();
      return res.status(200).json({ success: true, message: 'Job removed from saved', saved: false });
    }

    user.savedJobs.push(job._id);
    await user.save();
    return res.status(200).json({ success: true, message: 'Job saved', saved: true });
  } catch (err) {
    console.error('saveJob error:', err);
    sendError(res, 500, 'Server error while saving job');
  }
};

// ─────────────────────────────────────────────
// @desc    Get all saved jobs
// @route   GET /api/v1/jobs/saved
// @access  Private (jobSeeker only)
// ─────────────────────────────────────────────
exports.getSavedJobs = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedJobs',
      select: '_id title company location type status createdAt',
    });
    return res.status(200).json({ success: true, jobs: user.savedJobs });
  } catch (err) {
    console.error('getSavedJobs error:', err);
    sendError(res, 500, 'Server error while fetching saved jobs');
  }
};
