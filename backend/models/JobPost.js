const mongoose = require("mongoose");

const jobPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    company: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    requirements: {
      type: [String],
      default: [],
  
},

    location: {
      type: String,
      required: true
    },

    type: {
      type: String,
      enum: ["full-time", "part-time", "internship"], 
      default: "internship"
    },

    salary: {
      type: Number,
      min: 0 
    },

    category: {
      type: String,
      default: "Other" 
    },

    totalSlots: {
      type: Number,
      required: true,
      min: 1 
    },

    status: {
      type: String,
      enum: ["open", "closed"], 
      default: "open"
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true 
  }
);

module.exports = mongoose.model("JobPost", jobPostSchema);
