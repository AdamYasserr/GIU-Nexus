const mongoose = require("mongoose");
 
const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
 
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobPost",
      required: true,
    },
 
    coverLetter: {
      type: String,
    },
 
    status: {
      type: String,
      enum: ["pending", "shortlisted", "rejected"],
      default: "pending",
    },
 
    appliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false, // appliedAt serves as the creation timestamp
  }
);
 
const Application = mongoose.model("Application", applicationSchema);
 
module.exports = Application;
