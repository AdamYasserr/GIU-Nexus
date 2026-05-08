const JobPost = require('../models/JobPost');
const User = require('../models/User');
const fetch = require('node-fetch');
const axios = require('axios').create(); 

// ─────────────────────────────────────────────
// Helper: send a consistent error response
// ─────────────────────────────────────────────
const sendError = (res, statusCode, message) => {
  return res.status(statusCode).json({
    success: false,
    message,
  });
};

// ─────────────────────────────────────────────
// Helper: call Hugging Face with retry logic
// ─────────────────────────────────────────────
const classifyJobCategory = async (description, retries = 3) => {
  const candidateLabels = ['Frontend', 'Backend', 'AI/ML', 'DevOps', 'Data Engineering', 'Other'];

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await axios.create().post(
        'https://router.huggingface.co/hf-inference/models/facebook/bart-large-mnli',
        {
          inputs: description,
          parameters: { candidate_labels: candidateLabels },
          options: { wait_for_model: true },
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.HF_INFERENCE_TOKEN}`,
            'Content-Type': 'application/json',
          },
          timeout: 30000,
        }
      );

      const result = response.data;
      console.log('HF RESULT:', result);

      // New response format: array of {label, score}
      if (Array.isArray(result) && result.length > 0) {
        return result[0].label;
      }

      // Old response format: {labels[], scores[]}
      if (result.labels && result.labels.length > 0) {
        return result.labels[0];
      }

      return 'Other';

    } catch (err) {
      const msg = err.response?.data || err.message;
      console.error(`HF attempt ${attempt} failed:`, msg);

      if (attempt < retries) {
        console.log(`Retrying in 5s...`);
        await new Promise(r => setTimeout(r, 5000));
      }
    }
  }

  return 'Other';
};
// ─────────────────────────────────────────────
// @desc    Get all open jobs (public)
// @route   GET /api/jobs
// @access  Public
// ─────────────────────────────────────────────
exports.getJobs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      location,
      type,
      search,
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const filter = { status: 'open' };

    if (category) filter.category = category;
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (type) filter.type = type;

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { requirements: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;
    const sortOrder = order === 'asc' ? 1 : -1;

    const [jobs, total] = await Promise.all([
      JobPost.find(filter)
        .populate('createdBy', 'name email')
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      JobPost.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      data: jobs,
    });

  } catch (err) {
    console.error('getJobs error:', err);
    sendError(res, 500, 'Server error while fetching jobs');
  }
};

// ─────────────────────────────────────────────
// @desc    Get a single job by ID
// @route   GET /api/jobs/:id
// @access  Public
// ─────────────────────────────────────────────
exports.getJobById = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id)
      .populate('createdBy', 'name email')
      .lean();

    if (!job) {
      return sendError(res, 404, 'Job not found');
    }

    res.status(200).json({
      success: true,
      data: job,
    });

  } catch (err) {
    if (err.name === 'CastError') {
      return sendError(res, 400, 'Invalid job ID format');
    }
    console.error('getJobById error:', err);
    sendError(res, 500, 'Server error while fetching job');
  }
};

// ─────────────────────────────────────────────
// @desc    Create a new job
// @route   POST /api/jobs
// @access  Private (recruiter + approved only)
// ─────────────────────────────────────────────
exports.createJob = async (req, res) => {
  try {
    // ── Enforcement: must be recruiter ──────────────────────────
    if (req.user.role !== 'recruiter') {
      return sendError(res, 403, 'Only recruiters can post jobs');
    }

    // ── Enforcement: recruiter must be approved ─────────────────
    if (req.user.status !== 'approved') {
      return sendError(
        res,
        403,
        'Your recruiter account is pending approval. You cannot post jobs yet.'
      );
    }

    const {
      title,
      company,
      description,
      requirements,
      location,
      type,
      salary,
      totalSlots,
      status,
    } = req.body;

    // ── Basic Validation ────────────────────────────────────────
    if (!title || !company || !description || !location || !totalSlots) {
      return sendError(
        res,
        400,
        'Title, company, description, location, and totalSlots are required'
      );
    }

    // ── AI Job Category Classification ──────────────────────────
    let category = 'Other';

    try {
      category = await classifyJobCategory(description);
    } catch (err) {
      // Non-fatal — gracefully fall back to 'Other'
      console.error('Job classification failed:', err.message);
      category = 'Other';
    }

    // ── Create Job ──────────────────────────────────────────────
    const job = await JobPost.create({
      title,
      company,
      description,
      requirements: requirements || [],
      location,
      type,
      salary,
      totalSlots,
      category,
      status: status || 'open',
      createdBy: req.user.id,
    });

    await job.populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      data: job,
    });

  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return sendError(res, 400, messages.join('. '));
    }
    console.error('createJob error:', err);
    sendError(res, 500, 'Server error while creating job');
  }
};

// ─────────────────────────────────────────────
// @desc    Update a job
// @route   PUT /api/jobs/:id
// @access  Private (owner recruiter only)
// ─────────────────────────────────────────────
exports.updateJob = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id);

    if (!job) {
      return sendError(res, 404, 'Job not found');
    }

    // ── Enforcement: only owner recruiter can update ────────────
    if (job.createdBy.toString() !== req.user.id.toString()) {
      return sendError(
        res,
        403,
        'You are not authorized to update this job. Only the job owner can make changes.'
      );
    }

    // ── Whitelist updatable fields ──────────────────────────────
    const allowedUpdates = [
      'title',
      'company',
      'description',
      'requirements',
      'location',
      'type',
      'salary',
      'totalSlots',
      'category',
      'status',
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    const updatedJob = await job.save();
    await updatedJob.populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      data: updatedJob,
    });

  } catch (err) {
    if (err.name === 'CastError') {
      return sendError(res, 400, 'Invalid job ID format');
    }
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return sendError(res, 400, messages.join('. '));
    }
    console.error('updateJob error:', err);
    sendError(res, 500, 'Server error while updating job');
  }
};

// ─────────────────────────────────────────────
// @desc    Get recommended jobs
// @route   GET /api/jobs/recommended
// @access  Private (student)
// ─────────────────────────────────────────────
exports.getRecommendedJobs = async (req, res, next) => {
  try {
    const user = req.user;
    const userSkills = user.skills;

    if (!userSkills || userSkills.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No skills found for user',
      });
    }

    const studentText = userSkills.join(', ');

    const jobs = await JobPost.find({ status: 'open' }).populate('createdBy', 'name email');

    if (jobs.length === 0) {
      return res.status(200).json({
        success: true,
        jobs: [],
      });
    }

    const jobTexts = jobs.map((job) => {
      const requirements = Array.isArray(job.requirements)
        ? job.requirements.join(', ')
        : '';
      return `${job.title}. ${requirements}`;
    });

    let embeddings;

    try {
      const response = await fetch(
        'https://router.huggingface.co/hf-inference/models/sentence-transformers/all-MiniLM-L6-v2',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.HF_INFERENCE_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inputs: {
              source_sentence: studentText,
              sentences: jobTexts,
            },
          }),
        }
      );

      embeddings = await response.json();
      console.log('HF EMBEDDINGS RESPONSE:', embeddings);

      if (embeddings.error) {
        throw new Error(embeddings.error);
      }

    } catch (err) {
      console.error('HF embeddings failed:', err.message);

      return res.status(200).json({
        success: true,
        fallback: true,
        jobs,
      });
    }

    const scoredJobs = jobs.map((job, index) => ({
      ...job.toObject(),
      score: Number(embeddings[index].toFixed(4)),
    }));

    scoredJobs.sort((a, b) => b.score - a.score);

    res.status(200).json({
      success: true,
      count: scoredJobs.length,
      jobs: scoredJobs,
    });

  } catch (err) {
    next(err);
  }
};

exports.getMyJobs = async (req, res, next) => {
  try {
    const jobs = await JobPost.find({ createdBy: req.user._id })
      .populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      jobs
    });
  } catch (err) {
    next(err);
  }
};
// ─────────────────────────────────────────────
// @desc    Save / unsave a job
// @route   POST /api/jobs/:id/save
// @access  Private (student)
// ─────────────────────────────────────────────
exports.saveJob = async (req, res) => {
  try {

    const job = await JobPost.findById(req.params.id);

    if (!job) {
      return sendError(res, 404, 'Job not found');
    }

    if (job.status !== 'open') {
      return sendError(res, 400, 'Cannot save a closed job');
    }

    const user = await User.findById(req.user._id);

    // Ensure array exists
    if (!user.savedJobs) {
      user.savedJobs = [];
    }

    const alreadySaved = user.savedJobs.some(
      (id) => id.toString() === job._id.toString()
    );

    // Toggle unsave
    if (alreadySaved) {

      user.savedJobs = user.savedJobs.filter(
        (id) => id.toString() !== job._id.toString()
      );

      await user.save();

      return res.status(200).json({
        success: true,
        message: 'Job removed from saved',
        saved: false,
      });
    }

    // Save job
    user.savedJobs.push(job._id);

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Job saved',
      saved: true,
    });

  } catch (err) {

    console.error('saveJob error:', err);

    sendError(
      res,
      500,
      'Server error while saving job'
    );
  }
};

// ─────────────────────────────────────────────
// @desc    Get saved jobs
// @route   GET /api/jobs/saved
// @access  Private (student)
// ─────────────────────────────────────────────
exports.getSavedJobs = async (req, res) => {
  try {

    const user = await User.findById(
      req.user._id
    ).populate({
      path: 'savedJobs',
      select:
        '_id title company location type status createdAt',
    });

    return res.status(200).json({
      success: true,
      jobs: user.savedJobs,
    });

  } catch (err) {

    console.error('getSavedJobs error:', err);

    sendError(
      res,
      500,
      'Server error while fetching saved jobs'
    );
  }
};

