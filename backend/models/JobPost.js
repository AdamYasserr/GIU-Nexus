const mongoose = require("mongoose");

const jobPostSchema = new mongoose.Schema({
  title: {
    type: String
  },
  company: {
    type: String
  },
  description: {
    type: String
  },
  requirements: [
    {
      type: String
    }
  ],
  location: {
    type: String
  },
  type: {
    type: String
  },
  salary: {
    type: Number
  },
  category: {
    type: String
  },
  totalSlots: {
    type: Number
  },
  status: {
    type: String
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("JobPost", jobPostSchema);