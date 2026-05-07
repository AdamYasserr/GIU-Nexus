const express = require('express');
const router = express.Router();

const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
} = require('../controllers/jobController');

// ── Auth middleware from Sosa & Snaky ────────────────────────────
const { protect, authorize } = require('../middleware/auth');

// ── Public Routes ────────────────────────────────────────────────
router.get('/', getJobs);           // GET  /api/jobs
router.get('/:id', getJobById);     // GET  /api/jobs/:id

// ── Protected Routes (recruiter only) ───────────────────────────
router.post('/', protect, authorize('recruiter'), createJob);       // POST /api/jobs
router.put('/:id', protect, authorize('recruiter'), updateJob);     // PUT  /api/jobs/:id

// ── Teammate route placeholders ──────────────────────────────────
// Aql   → POST /api/jobs/:id/save      saveJob()
//         GET  /api/jobs/saved         getSavedJobs()
// Masa  → GET  /api/jobs/recommended   getRecommendedJobs()
// Omayr → GET  /api/jobs/my            getMyJobs()

module.exports = router;
