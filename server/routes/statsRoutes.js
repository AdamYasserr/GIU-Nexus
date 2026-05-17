const express = require('express');
const router = express.Router();
const User = require('../models/User');
const JobPost = require('../models/JobPost');

router.get('/', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalJobs = await JobPost.countDocuments();
    const totalRecruiters = await User.countDocuments({ role: 'recruiter' });
    const totalSeekers = await User.countDocuments({ role: 'student' });
    res.json({ totalUsers, totalJobs, totalRecruiters, totalSeekers });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
