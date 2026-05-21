const path = require("path");
const fs = require("fs");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// ── helpers ──────────────────────────────────────────────
const publicFields = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  bio: u.bio || "",
  skills: u.skills || [],
  profilePicture: u.profilePicture || "",
  location: u.location || "",
  phone: u.phone || "",
  experience: u.experience || [],
  education: u.education || [],
  status: u.status,
});

// =========================================
// GET PROFILE
// =========================================
exports.getProfile = async (req, res, next) => {
  try {

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated",
      });
    }

    res.status(200).json({
      success: true,
      user: publicFields(req.user),
    });

  } catch (err) {
    next(err);
  }
};

// =========================================
// UPDATE PROFILE
// =========================================
exports.updateProfile = async (req, res, next) => {
  try {

    const {
      name,
      bio,
      location,
      phone,
      skills,
      experience,
      education,
    } = req.body || {};

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (name !== undefined) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (location !== undefined) user.location = location;
    if (phone !== undefined) user.phone = phone;
    if (skills !== undefined) user.skills = skills;
    if (experience !== undefined) user.experience = experience;
    if (education !== undefined) user.education = education;

    await user.save();

    res.status(200).json({
      success: true,
      user: publicFields(user),
    });

  } catch (err) {
    next(err);
  }
};

// =========================================
// UPLOAD PROFILE PICTURE
// =========================================
exports.uploadProfilePicture = async (req, res, next) => {
  try {

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Delete old picture if local
    if (
      user.profilePicture &&
      user.profilePicture.startsWith("/uploads/")
    ) {

      const oldPath = path.join(
        __dirname,
        "..",
        "public",
        user.profilePicture
      );

      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    user.profilePicture = `/uploads/profiles/${req.file.filename}`;

    await user.save();

    res.status(200).json({
      success: true,
      profilePicture: user.profilePicture,
    });

  } catch (err) {
    next(err);
  }
};

// =========================================
// REMOVE PROFILE PICTURE
// =========================================
exports.removeProfilePicture = async (req, res, next) => {
  try {

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (
      user.profilePicture &&
      user.profilePicture.startsWith("/uploads/")
    ) {

      const oldPath = path.join(
        __dirname,
        "..",
        "public",
        user.profilePicture
      );

      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    user.profilePicture = "";

    await user.save();

    res.status(200).json({
      success: true,
      profilePicture: "",
    });

  } catch (err) {
    next(err);
  }
};

// =========================================
// CHANGE PASSWORD
// =========================================
exports.changePassword = async (req, res, next) => {
  try {

    const { currentPassword, newPassword } = req.body || {};

    const user = await User.findById(req.user._id)
      .select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    user.password = newPassword;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });

  } catch (err) {
    next(err);
  }
};

// =========================================
// EXTRACT SKILLS (HuggingFace NER)
// =========================================
exports.extractSkills = async (req, res, next) => {
  try {

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const bioText = req.body?.bio || user.bio || "";

    if (bioText.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Bio is empty. Update your profile first.",
      });
    }

    // Save latest bio if sent
    if (req.body?.bio) {
      user.bio = req.body.bio;
      await user.save();
    }

    // Retry HuggingFace request
    let result = null;
    let lastError = null;

    for (let attempt = 1; attempt <= 3; attempt++) {

      console.log(`HF attempt ${attempt}...`);

      try {

        const response = await fetch(
          "https://router.huggingface.co/hf-inference/models/dslim/bert-base-NER",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${process.env.HF_API_TOKEN}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              inputs: bioText,
              options: { wait_for_model: true },
            }),
          }
        );

        const rawText = await response.text();

        console.log(
          `HF attempt ${attempt} status:`,
          response.status
        );

        console.log(
          `HF attempt ${attempt} raw:`,
          rawText.slice(0, 300)
        );

        if (!response.ok) {

          lastError = `HTTP ${response.status}: ${rawText.slice(0, 200)}`;

          await new Promise((r) =>
            setTimeout(r, 3000)
          );

          continue;
        }

        result = JSON.parse(rawText);

        break;

      } catch (err) {

        lastError = err.message;

        await new Promise((r) =>
          setTimeout(r, 3000)
        );
      }
    }

    if (!result) {
      return res.status(502).json({
        success: false,
        message:
          "HuggingFace model unavailable after 3 attempts",
        detail: lastError,
      });
    }

    if (!Array.isArray(result)) {
      return res.status(502).json({
        success: false,
        message:
          result.error ||
          "Unexpected response shape from HuggingFace",
      });
    }

    const entities = Array.isArray(result[0])
      ? result[0]
      : result;

    // Merge BERT subword tokens
    const mergedEntities = [];

    for (const entity of entities) {

      if (
        entity.word.startsWith("##") &&
        mergedEntities.length > 0
      ) {

        mergedEntities[
          mergedEntities.length - 1
        ].word += entity.word.slice(2);

      } else {

        mergedEntities.push({
          ...entity,
        });
      }
    }

    // Extract technical skills
    const skills = mergedEntities
      .filter(
        (e) =>
          e.entity_group === "MISC" ||
          e.entity_group === "ORG"
      )
      .map((e) =>
        e.word.replace(/\s+/g, "")
      );

    // =========================================
    // SKILL NORMALIZATION + CLEANING
    // =========================================

    const SKILL_MAPPINGS = {
      reactjs: "React",
      react: "React",
      node: "Node.js",
      nodejs: "Node.js",
      js: "JavaScript",
      javascript: "JavaScript",
      ts: "TypeScript",
      typescript: "TypeScript",
      mongo: "MongoDB",
      mongodb: "MongoDB",
      expressjs: "Express",
      express: "Express",
      ai: "Artificial Intelligence",
      ml: "Machine Learning",
      py: "Python",
      awscloud: "AWS",
      gitgithub: "Git",
    };

    const VALID_SKILLS = [
      "React",
      "Node.js",
      "JavaScript",
      "TypeScript",
      "MongoDB",
      "Express",
      "Python",
      "Java",
      "C++",
      "Docker",
      "AWS",
      "Git",
      "TensorFlow",
      "Machine Learning",
      "Artificial Intelligence",
      "SQL",
      "HTML",
      "CSS",
      "Next.js",
      "React Native",
      "Firebase",
      "Tailwind",
      "Redux",
      "REST API",
      "GraphQL",
    ];

    const normalizedSkills = skills
      .map((s) =>
        s
          .replace(/[^a-zA-Z0-9+#.]/g, "")
          .trim()
          .toLowerCase()
      )
      .filter(Boolean)
      .map((s) => SKILL_MAPPINGS[s] || s);

    const cleanSkills = [
      ...new Set(
        normalizedSkills.filter((s) =>
          VALID_SKILLS.includes(s)
        )
      ),
    ];

    // Save extracted skills
    user.skills = cleanSkills;

    await user.save();

    res.status(200).json({
      success: true,
      bio: bioText,
      skills: cleanSkills,
      extracted: mergedEntities,
    });

  } catch (err) {

    console.error(
      "Extract skills error:",
      err.message
    );

    next(err);
  }
};