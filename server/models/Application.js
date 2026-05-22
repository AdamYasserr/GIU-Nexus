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
      maxlength: 1000,
      trim: true,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "reviewed",
        "shortlisted",
        "accepted",
        "rejected",
      ],
      default: "pending",
      required: true,
    },

    appliedAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
  },
  {
    timestamps: false,
  }
);

applicationSchema.index(
  { user: 1, job: 1 },
  { unique: true }
);

applicationSchema.index({ user: 1 });
applicationSchema.index({ job: 1 });

const Application = mongoose.model(
  "Application",
  applicationSchema
);

module.exports = Application;