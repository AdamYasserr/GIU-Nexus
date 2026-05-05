const User = require('../models/User');

exports.updateUserStatus = async (req, res, next) => {
  try {
    // 1. Get data from request
    const userId = req.params.id;
    const { status } = req.body;

    // 2. Validate status
    const allowedStatuses = ["pending", "approved", "rejected"];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value"
      });
    }

    // 3. Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // 4. Update status
    user.status = status;

    // 5. Save
    await user.save();

    // 6. Return response
    res.status(200).json({
      success: true,
      user
    });

  } catch (err) {
    next(err);
  }
};


