const express = require('express');
const router = express.Router();

const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  getRecommendedJobs,
  saveJob,
  getSavedJobs,
  getMyJobs,
} = require('../controllers/jobController');

// ── Auth middleware ─────────────────────────────────────────────
const { protect, authorize } = require('../middleware/auth');

// ── Public Routes ───────────────────────────────────────────────
router.get('/', getJobs);

// ── Recommended Jobs (student only) ────────────────────────────
router.get(
  '/recommended',
  protect,
  authorize('student'),
  getRecommendedJobs
);

// ── Saved Jobs Routes (student only) ───────────────────────────
router.get(
  '/saved',
  protect,
  authorize('student'),
  getSavedJobs
);

router.post(
  '/:id/save',
  protect,
  authorize('student'),
  saveJob
);

// ── Personal Recruiter Jobs ────────────────────────────────────
router.get(
  '/my',
  protect,
  authorize('recruiter'),
  getMyJobs
);

// ── Public Single Job ───────────────────────────────────────────
router.get('/:id', getJobById);

// ── Recruiter Routes ────────────────────────────────────────────
router.post(
  '/',
  protect,
  authorize('recruiter'),
  createJob
);

router.put(
  '/:id',
  protect,
  authorize('recruiter'),
  updateJob
);

module.exports = router;