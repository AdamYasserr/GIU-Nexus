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
const {
  getRecruiterJobApplicants,
  deleteRecruiterJob,
} = require('../controllers/recruiterController');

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

// ── Recruiter applicants for a job ──────────────────────────────
router.get(
  '/:id/applicants',
  protect,
  authorize('recruiter'),
  getRecruiterJobApplicants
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

router.delete(
  '/:id',
  protect,
  authorize('recruiter'),
  deleteRecruiterJob
);

module.exports = router;
