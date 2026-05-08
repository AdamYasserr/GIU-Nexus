const User = require('../models/User');
const bcrypt = require('bcryptjs');
const hf = require('../services/hfService');


exports.getProfile = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user
    });
  } catch (err) {
    next(err);
  }
};


exports.updateProfile = async (req, res, next) => {
  try {
    const { name, bio, profilePicture } = req.body;

    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (bio) user.bio = bio;
    if (profilePicture) user.profilePicture = profilePicture;

    await user.save();

    res.status(200).json({
      success: true,
      user
    });
  } catch (err) {
    next(err);
  }
};


exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully'
    });

  } catch (err) {
    next(err);
  }
};

exports.extractSkills = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user.bio || user.bio.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Bio is empty. Update your profile first.'
      });
    }

    try {
    
      const result = await hf.tokenClassification({
        model: "dslim/bert-base-NER",
        inputs: user.bio
      });

     
      let skills = result
        .filter(e => e.entity_group === 'MISC' || e.entity_group === 'ORG')
        .map(e => e.word);

      const cleanSkills = [...new Set(
        skills.map(s =>
          s.replace(/[^a-zA-Z0-9+#.]/g, '').trim()
        )
      )];

     
      user.skills = cleanSkills;
      await user.save();

      res.status(200).json({
      success: true,
      skills: cleanSkills,
      extracted: skills

      });

    } catch (hfError) {
      console.error(hfError);

      res.status(200).json({
        success: true,
        skills: user.skills || [],
        message: 'HF failed, returning existing skills'
      });
    }

  } catch (err) {
    next(err);
  }
};