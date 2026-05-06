const express = require('express');
const router = express.Router();

const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  getRecommendedJobs,
} = require('../controllers/jobController');

const { protect, authorize } = require('../middleware/auth');

// Public Routes
router.get('/', getJobs);
router.get('/:id', getJobById);

// Recruiter Routes
router.post('/', protect, authorize('recruiter'), createJob);
router.put('/:id', protect, authorize('recruiter'), updateJob);

// Recommended Jobs
router.get(
  '/recommended',
  protect,
  authorize('student'),
  getRecommendedJobs
);

module.exports = router;