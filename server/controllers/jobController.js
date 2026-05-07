const JobPost = require('../models/JobPost');

// ─────────────────────────────────────────────
// Helper: send a consistent error response
// ─────────────────────────────────────────────
const sendError = (res, statusCode, message) => {
  return res.status(statusCode).json({ success: false, message });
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

    // Always show only open jobs publicly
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

    res.status(200).json({ success: true, data: job });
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
//
// NOTE: Adam will plug AI classification into this
//       function to auto-fill job.category.
// ─────────────────────────────────────────────
exports.createJob = async (req, res) => {
  try {
    // ── Enforcement: must be a recruiter ────────────────────────
    if (req.user.role !== 'recruiter') {
      return sendError(res, 403, 'Only recruiters can post jobs');
    }

    // ── Enforcement: recruiter must be approved by admin ────────
    if (req.user.status !== "approved") {
        return sendError(
        res,
        403,
      "Your recruiter account is pending approval. You cannot post jobs yet."
  );
    }

    // ────────────────────────────────────────────────────────────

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

    // Basic validation
    if (!title || !company || !description || !location || !totalSlots) {
      return sendError(
        res,
        400,
        'Title, company, description, location, and totalSlots are required'
      );
    }

    // ── AI Category Classification (Adam's integration point) ────
    // Adam will replace this with actual AI call:
    //   const category = await classifyJobCategory(title, description);
    let category = req.body.category || 'Other';
    // ────────────────────────────────────────────────────────────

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

    res.status(201).json({ success: true, data: job });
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

    // ── Enforcement: only the recruiter who created this job ─────
    if (job.createdBy.toString() !== req.user.id.toString()) {
      return sendError(
        res,
        403,
        'You are not authorized to update this job. Only the job owner can make changes.'
      );
    }
    // ────────────────────────────────────────────────────────────

    // Whitelist updatable fields — createdBy is never updatable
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

    res.status(200).json({ success: true, data: updatedJob });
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