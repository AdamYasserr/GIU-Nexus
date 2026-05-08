const User = require("../models/User");
const bcrypt = require("bcryptjs");
const hf = require("../services/hfService");

// GET profile
exports.getProfile = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        bio: req.user.bio,
        skills: req.user.skills,
        profilePicture: req.user.profilePicture,
        status: req.user.status,
      },
    });
  } catch (err) {
    next(err);
  }
};

// UPDATE profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, bio, profilePicture, skills } = req.body;

    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (bio) user.bio = bio;
    if (profilePicture) user.profilePicture = profilePicture;
    if (skills) user.skills = skills;

    await user.save();

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        bio: user.bio,
        skills: user.skills,
        profilePicture: user.profilePicture,
        status: user.status,
      },
    });
  } catch (err) {
    next(err);
  }
};

// CHANGE password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select("+password");

    const isMatch = await bcrypt.compare(currentPassword, user.password);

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

// EXTRACT skills
exports.extractSkills = async (req, res, next) => {
  try {

    const user = await User.findById(req.user._id);

    // Allow either:
    // 1. req.body.bio (for testing/demo)
    // 2. existing user.bio from DB
    const bioText =
      req.body.bio ||
      user.bio;

    if (!bioText || bioText.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Bio is empty. Update your profile first.",
      });
    }

    // Optional:
    // persist bio if passed in request
    if (req.body.bio) {
      user.bio = req.body.bio;
      await user.save();
    }

    // Retry up to 3 times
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
              options: {
                wait_for_model: true,
              },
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

          lastError =
            `HTTP ${response.status}: ${rawText.slice(0, 200)}`;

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

    // HF unavailable
    if (!result) {
      return res.status(502).json({
        success: false,
        message:
          "HuggingFace model unavailable after 3 attempts",
        detail: lastError,
      });
    }

    // Unexpected response
    if (!Array.isArray(result)) {
      return res.status(502).json({
        success: false,
        message:
          result.error ||
          "Unexpected response shape from HuggingFace",
      });
    }

    const entities =
      Array.isArray(result[0])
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

    // Extract probable technical skills
    const skills = mergedEntities
      .filter(
        (e) =>
          e.entity_group === "MISC" ||
          e.entity_group === "ORG"
      )
      .map((e) =>
        e.word.replace(/\s+/g, "")
      );

    // Clean skills
    const cleanSkills = [
      ...new Set(
        skills
          .map((s) =>
            s
              .replace(/[^a-zA-Z0-9+#.]/g, "")
              .trim()
          )
          .filter((s) => s.length > 1)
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