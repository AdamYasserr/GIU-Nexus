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

// ── Future Teammate Routes ──────────────────────────────────────
// Aql   → POST /api/jobs/:id/save
//         GET  /api/jobs/saved
// Omayr → GET  /api/jobs/my

module.exports = router;