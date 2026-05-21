const express = require('express');
const {
  getProfile,
  updateProfile,
  uploadProfilePicture,
  removeProfilePicture,
  changePassword,
  extractSkills
} = require('../controllers/profileController');

const { protect } = require('../middleware/auth');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/',                  protect, getProfile);
router.patch('/',                protect, updateProfile);
router.post('/picture',          protect, upload.single('profilePicture'), uploadProfilePicture);
router.delete('/picture',        protect, removeProfilePicture);
router.patch('/change-password', protect, changePassword);
router.post('/extract-skills',   protect, extractSkills);

module.exports = router;