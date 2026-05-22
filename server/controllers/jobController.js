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

  const candidateLabels = [
    'Frontend',
    'Backend',
    'AI/ML',
    'DevOps',
    'Data Engineering',
    'Other',
  ];

  for (let attempt = 1; attempt <= retries; attempt++) {

    try {

      const response = await axios.create().post(
        'https://router.huggingface.co/hf-inference/models/facebook/bart-large-mnli',
        {
          inputs: description,
          parameters: {
            candidate_labels: candidateLabels,
          },
          options: {
            wait_for_model: true,
          },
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

      // New response format
      if (
        Array.isArray(result) &&
        result.length > 0
      ) {
        return result[0].label;
      }

      // Old response format
      if (
        result.labels &&
        result.labels.length > 0
      ) {
        return result.labels[0];
      }

      return 'Other';

    } catch (err) {

      const msg =
        err.response?.data ||
        err.message;

      console.error(
        `HF attempt ${attempt} failed:`,
        msg
      );

      if (attempt < retries) {

        await new Promise((r) =>
          setTimeout(r, 5000)
        );
      }
    }
  }

  return 'Other';
};

// ─────────────────────────────────────────────
// @desc    Get all open jobs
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

    const filter = {
      status: 'open',
    };

    if (category) {
      filter.category = category;
    }

    if (location) {
      filter.location = {
        $regex: location,
        $options: 'i',
      };
    }

    if (type) {
      filter.type = type;
    }

    if (search) {

      filter.$or = [
        {
          title: {
            $regex: search,
            $options: 'i',
          },
        },
        {
          description: {
            $regex: search,
            $options: 'i',
          },
        },
        {
          company: {
            $regex: search,
            $options: 'i',
          },
        },
        {
          requirements: {
            $in: [new RegExp(search, 'i')],
          },
        },
      ];
    }

    const pageNum = Math.max(
      1,
      parseInt(page)
    );

    const limitNum = Math.min(
      50,
      Math.max(1, parseInt(limit))
    );

    const skip =
      (pageNum - 1) * limitNum;

    const sortOrder =
      order === 'asc' ? 1 : -1;

    const [jobs, total] =
      await Promise.all([
        JobPost.find(filter)
          .populate(
            'createdBy',
            'name email'
          )
          .sort({
            [sortBy]: sortOrder,
          })
          .skip(skip)
          .limit(limitNum)
          .lean(),

        JobPost.countDocuments(filter),
      ]);

    res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      totalPages: Math.ceil(
        total / limitNum
      ),
      currentPage: pageNum,
      data: jobs,
    });

  } catch (err) {

    console.error(
      'getJobs error:',
      err
    );

    sendError(
      res,
      500,
      'Server error while fetching jobs'
    );
  }
};

// ─────────────────────────────────────────────
// @desc    Get single job
// @route   GET /api/jobs/:id
// @access  Public
// ─────────────────────────────────────────────
exports.getJobById = async (req, res) => {
  try {

    const job = await JobPost.findById(
      req.params.id
    )
      .populate(
        'createdBy',
        'name email'
      )
      .lean();

    if (!job) {
      return sendError(
        res,
        404,
        'Job not found'
      );
    }

    res.status(200).json({
      success: true,
      data: job,
    });

  } catch (err) {

    if (err.name === 'CastError') {
      return sendError(
        res,
        400,
        'Invalid job ID format'
      );
    }

    console.error(
      'getJobById error:',
      err
    );

    sendError(
      res,
      500,
      'Server error while fetching job'
    );
  }
};

// ─────────────────────────────────────────────
// @desc    Create job
// @route   POST /api/jobs
// @access  Recruiter
// ─────────────────────────────────────────────
exports.createJob = async (req, res) => {
  try {

    if (req.user.role !== 'recruiter') {
      return sendError(
        res,
        403,
        'Only recruiters can post jobs'
      );
    }

    if (['rejected', 'suspended'].includes(req.user.status)) {
      return sendError(
        res,
        403,
        'Recruiter account is not allowed to post jobs'
      );
    }

    const {
      title,
      company,
      description,
      requirements,
      requiredSkills,
      location,
      type,
      employmentType,
      salary,
      totalSlots,
      category: requestedCategory,
      status,
    } = req.body;

    if (
      !title ||
      !company ||
      !description ||
      !location ||
      !totalSlots
    ) {
      return sendError(
        res,
        400,
        'Missing required fields'
      );
    }

    let category = requestedCategory || 'Other';

    if (!requestedCategory) {
      try {

        category =
          await classifyJobCategory(
            description
          );

      } catch (err) {

        console.error(
          'Job classification failed:',
          err.message
        );

        category = 'Other';
      }
    }

    const job = await JobPost.create({
      title,
      company,
      description,
      requirements:
        requirements || requiredSkills || [],
      location,
      type: type || employmentType,
      salary,
      totalSlots,
      category,
      status: status || 'open',
      createdBy: req.user.id,
    });

    await job.populate(
      'createdBy',
      'name email'
    );

    res.status(201).json({
      success: true,
      data: job,
    });

  } catch (err) {

    console.error(
      'createJob error:',
      err
    );

    sendError(
      res,
      500,
      'Server error while creating job'
    );
  }
};

// ─────────────────────────────────────────────
// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Recruiter owner
// ─────────────────────────────────────────────
exports.updateJob = async (req, res) => {
  try {

    const job =
      await JobPost.findById(
        req.params.id
      );

    if (!job) {
      return sendError(
        res,
        404,
        'Job not found'
      );
    }

    if (
      job.createdBy.toString() !==
      req.user.id.toString()
    ) {
      return sendError(
        res,
        403,
        'Unauthorized'
      );
    }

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

    allowedUpdates.forEach(
      (field) => {

        if (
          req.body[field] !== undefined
        ) {
          job[field] =
            req.body[field];
        }
      }
    );

    const updatedJob =
      await job.save();

    await updatedJob.populate(
      'createdBy',
      'name email'
    );

    res.status(200).json({
      success: true,
      data: updatedJob,
    });

  } catch (err) {

    console.error(
      'updateJob error:',
      err
    );

    sendError(
      res,
      500,
      'Server error while updating job'
    );
  }
};

// ─────────────────────────────────────────────
// @desc    Get recommended jobs
// @route   GET /api/jobs/recommended
// @access  Student
// ─────────────────────────────────────────────
exports.getRecommendedJobs = async (
  req,
  res,
  next
) => {

  try {

    const user = req.user;

    const userSkills =
      user.skills || [];

    if (
      !userSkills ||
      userSkills.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          'No skills found for user',
      });
    }

    const studentText =
      userSkills.join(', ');

    const jobs =
      await JobPost.find({
        status: 'open',
      }).populate(
        'createdBy',
        'name email'
      );

    if (jobs.length === 0) {
      return res.status(200).json({
        success: true,
        jobs: [],
      });
    }

    const jobTexts = jobs.map(
      (job) => {

        const requirements =
          Array.isArray(
            job.requirements
          )
            ? job.requirements.join(
                ', '
              )
            : '';

        return `${job.title}. ${requirements}`;
      }
    );

    let embeddings;

    try {

      const response = await fetch(
        'https://router.huggingface.co/hf-inference/models/sentence-transformers/all-MiniLM-L6-v2',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.HF_INFERENCE_TOKEN}`,
            'Content-Type':
              'application/json',
          },
          body: JSON.stringify({
            inputs: {
              source_sentence:
                studentText,
              sentences: jobTexts,
            },
          }),
        }
      );

      embeddings =
        await response.json();

      console.log(
        'HF EMBEDDINGS RESPONSE:',
        embeddings
      );

      if (embeddings.error) {
        throw new Error(
          embeddings.error
        );
      }

    } catch (err) {

      console.error(
        'HF embeddings failed:',
        err.message
      );

      return res.status(200).json({
        success: true,
        fallback: true,
        jobs: jobs
          .sort(
            (a, b) =>
              new Date(
                b.createdAt
              ) -
              new Date(
                a.createdAt
              )
          )
          .slice(0, 5),
      });
    }

    // =========================================
    // HYBRID AI SCORING
    // =========================================

    const normalizeSkill = (
  skill
) => {

  const normalized = skill
    .toLowerCase()
    .trim();

  const mappings = {
    reactjs: "react",
    "react.js": "react",
    nodejs: "node.js",
    node: "node.js",
    mongo: "mongodb",
    js: "javascript",
  };

  return mappings[normalized] || normalized;
};

    const userSkillSet =
      new Set(
        userSkills.map(
          normalizeSkill
        )
      );

    const scoredJobs =
      jobs.map((job, index) => {

        const embeddingScore =
          Number(
            embeddings[
              index
            ].toFixed(4)
          );

        const jobSkills =
          Array.isArray(
            job.requirements
          )
            ? job.requirements.map(
                normalizeSkill
              )
            : [];

        const matchedSkills =
          jobSkills.filter(
            (skill) =>
              userSkillSet.has(
                skill
              )
          );

        const skillScore =
          jobSkills.length > 0
            ? matchedSkills.length /
              jobSkills.length
            : 0;

        let categoryBonus = 0;

        // Frontend
        if (
          userSkills.some((s) =>
            [
              'React',
              'JavaScript',
              'CSS',
              'HTML',
            ].includes(s)
          ) &&
          job.category ===
            'Frontend'
        ) {
          categoryBonus = 0.1;
        }

        // Backend
        if (
          userSkills.some((s) =>
            [
              'Node.js',
              'MongoDB',
              'Express',
              'SQL',
            ].includes(s)
          ) &&
          job.category ===
            'Backend'
        ) {
          categoryBonus = 0.1;
        }

        // AI/ML
        if (
          userSkills.some((s) =>
            [
              'Machine Learning',
              'TensorFlow',
              'Python',
              'Artificial Intelligence',
            ].includes(s)
          ) &&
          job.category ===
            'AI/ML'
        ) {
          categoryBonus = 0.1;
        }

        const finalScore =
          embeddingScore * 0.7 +
          skillScore * 0.2 +
          categoryBonus;

        return {
          ...job.toObject(),
          score: Number(
            finalScore.toFixed(
              4
            )
          ),
          matchedSkills,
        };
      });

    scoredJobs.sort(
      (a, b) =>
        b.score - a.score
    );

   const filteredJobs =
  scoredJobs.filter(
    (job) =>
      job.score >= 0.2
  );

    res.status(200).json({
      success: true,
      count:
        filteredJobs.length,
      jobs: filteredJobs,
    });

  } catch (err) {

    console.error(
      'Recommendation error:',
      err.message
    );

    next(err);
  }
};

// ─────────────────────────────────────────────
// @desc    Recruiter jobs
// @route   GET /api/jobs/my
// @access  Recruiter
// ─────────────────────────────────────────────
exports.getMyJobs = async (
  req,
  res,
  next
) => {

  try {

    const jobs =
      await JobPost.find({
        createdBy:
          req.user._id,
      }).populate(
        'createdBy',
        'name email'
      );

    res.status(200).json({
      success: true,
      jobs,
    });

  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// @desc    Save/unsave job
// @route   POST /api/jobs/:id/save
// @access  Student
// ─────────────────────────────────────────────
exports.saveJob = async (
  req,
  res
) => {

  try {

    const job =
      await JobPost.findById(
        req.params.id
      );

    if (!job) {
      return sendError(
        res,
        404,
        'Job not found'
      );
    }

    if (
      job.status !== 'open'
    ) {
      return sendError(
        res,
        400,
        'Cannot save closed job'
      );
    }

    const user =
      await User.findById(
        req.user._id
      );

    if (!user.savedJobs) {
      user.savedJobs = [];
    }

    const alreadySaved =
      user.savedJobs.some(
        (id) =>
          id.toString() ===
          job._id.toString()
      );

    // Toggle unsave
    if (alreadySaved) {

      user.savedJobs =
        user.savedJobs.filter(
          (id) =>
            id.toString() !==
            job._id.toString()
        );

      await user.save();

      return res.status(200).json({
        success: true,
        message:
          'Job removed from saved',
        saved: false,
      });
    }

    // Save
    user.savedJobs.push(
      job._id
    );

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Job saved',
      saved: true,
    });

  } catch (err) {

    console.error(
      'saveJob error:',
      err
    );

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
// @access  Student
// ─────────────────────────────────────────────
exports.getSavedJobs = async (
  req,
  res
) => {

  try {

    const user =
      await User.findById(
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

    console.error(
      'getSavedJobs error:',
      err
    );

    sendError(
      res,
      500,
      'Server error while fetching saved jobs'
    );
  }
};
