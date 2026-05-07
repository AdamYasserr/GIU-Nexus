const express = require('express');
const router = express.Router();

const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  getRecommendedJobs,
} = require('../controllers/jobController');

// ── Auth middleware ─────────────────────────────────────────────
const { protect, authorize } = require('../middleware/auth');

// ── Public Routes ───────────────────────────────────────────────
router.get('/', getJobs);

// ── Masa: Recommended Jobs (student only) ──────────────────────
router.get(
  '/recommended',
  protect,
  authorize('student'),
  getRecommendedJobs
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

// GET /api/v1/jobs/saved  – all saved jobs for the logged-in job seeker
router.get("/saved", protect, authorize("jobSeeker"), getSavedJobs);

// POST /api/v1/jobs/:id/save  – toggle save / unsave a job
router.post("/:id/save", protect, authorize("jobSeeker"), saveJob);
// Omayr → GET  /api/jobs/my

module.exports = router;