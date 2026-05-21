const JobPost = require("../models/JobPost");
const User = require("../models/User");
const hf = require("../services/hfService");

const normalizeSkill = (skill = "") =>
  skill
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, "")
    .replace(/\s+/g, " ");

const cosineSimilarity = (a = [], b = []) => {
  if (!a.length || !b.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (!normA || !normB) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

const getCategoryBonus = (jobText, userSkills) => {
  const text = jobText.toLowerCase();
  const hasAny = (terms) => terms.some((t) => text.includes(t) || userSkills.has(t));
  if (hasAny(["react", "frontend", "html", "css", "ui", "javascript"])) return 0.1;
  if (hasAny(["node", "backend", "express", "api", "sql", "mongodb"])) return 0.1;
  if (hasAny(["machine learning", "ai", "artificial intelligence", "tensorflow", "pytorch"])) return 0.1;
  return 0;
};

exports.getJobs = async (req, res, next) => {
  try {
    const { keyword, location, category, type } = req.query;
    const query = { status: "open" };
    if (keyword) query.$or = [{ title: new RegExp(keyword, "i") }, { description: new RegExp(keyword, "i") }];
    if (location) query.location = new RegExp(location, "i");
    if (category) query.category = new RegExp(category, "i");
    if (type) query.type = type;
    const jobs = await JobPost.find(query).sort({ createdAt: -1 });
    res.status(200).json(jobs);
  } catch (err) { next(err); }
};

exports.getJobById = async (req, res, next) => {
  try {
    const job = await JobPost.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    res.status(200).json(job);
  } catch (err) { next(err); }
};

exports.createJob = async (req, res, next) => {
  try {
    const job = await JobPost.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, job });
  } catch (err) { next(err); }
};

exports.updateJob = async (req, res, next) => {
  try {
    const job = await JobPost.findOneAndUpdate({ _id: req.params.id, createdBy: req.user._id }, req.body, { new: true, runValidators: true });
    if (!job) return res.status(404).json({ success: false, message: "Job not found or unauthorized" });
    res.status(200).json({ success: true, job });
  } catch (err) { next(err); }
};

exports.getMyJobs = async (req, res, next) => {
  try {
    const jobs = await JobPost.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, jobs });
  } catch (err) { next(err); }
};

exports.saveJob = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const job = await JobPost.findById(req.params.id);
    if (!user || !job) return res.status(404).json({ success: false, message: "User or job not found" });
    const idx = user.savedJobs.findIndex((id) => id.toString() === req.params.id);
    if (idx >= 0) user.savedJobs.splice(idx, 1); else user.savedJobs.push(job._id);
    await user.save();
    res.status(200).json({ success: true, savedJobs: user.savedJobs });
  } catch (err) { next(err); }
};

exports.getSavedJobs = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate("savedJobs");
    res.status(200).json({ success: true, savedJobs: user?.savedJobs || [] });
  } catch (err) { next(err); }
};

exports.getRecommendedJobs = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const jobs = await JobPost.find({ status: "open" }).sort({ createdAt: -1 });
    if (!jobs.length) return res.status(200).json([]);

    const userText = `${user.bio || ""} ${(user.skills || []).join(" ")}`.trim();
    const userSkillsSet = new Set((user.skills || []).map(normalizeSkill));
    let userEmbedding = [];

    if (userText) {
      try {
        userEmbedding = await hf.featureExtraction({ model: "sentence-transformers/all-MiniLM-L6-v2", inputs: userText });
      } catch (_) {
        userEmbedding = [];
      }
    }

    const scoredJobs = [];
    for (const job of jobs) {
      const jobSkills = [job.title, ...(job.requirements || []), job.category, job.description]
        .join(" ")
        .split(/[\s,\/|]+/)
        .map(normalizeSkill)
        .filter(Boolean);
      const uniqueJobSkills = [...new Set(jobSkills)];
      const matchedSkills = uniqueJobSkills.filter((s) => userSkillsSet.has(s));
      const skillScore = uniqueJobSkills.length ? matchedSkills.length / uniqueJobSkills.length : 0;

      const jobText = `${job.title} ${job.description} ${(job.requirements || []).join(" ")} ${job.category || ""}`;
      let embeddingScore = 0;
      if (userEmbedding.length) {
        try {
          const jobEmbedding = await hf.featureExtraction({ model: "sentence-transformers/all-MiniLM-L6-v2", inputs: jobText });
          embeddingScore = (cosineSimilarity(userEmbedding, jobEmbedding) + 1) / 2;
        } catch (_) {
          embeddingScore = 0;
        }
      }

      const categoryBonus = getCategoryBonus(jobText, userSkillsSet);
      const finalScore = embeddingScore * 0.7 + skillScore * 0.2 + categoryBonus;
      if (finalScore >= 0.45) {
        scoredJobs.push({
          ...job.toObject(),
          embeddingScore: Number(embeddingScore.toFixed(3)),
          skillScore: Number(skillScore.toFixed(3)),
          categoryBonus: Number(categoryBonus.toFixed(3)),
          score: Number(finalScore.toFixed(3)),
          matchScore: Math.min(99, Math.round(finalScore * 100)),
          matchedSkills,
        });
      }
    }

    if (!scoredJobs.length) {
      const fallback = jobs.slice(0, 6).map((job) => ({ ...job.toObject(), score: 0.45, matchScore: 45, matchedSkills: [] }));
      return res.status(200).json(fallback);
    }

    scoredJobs.sort((a, b) => b.score - a.score);
    res.status(200).json(scoredJobs);
  } catch (err) { next(err); }
};
