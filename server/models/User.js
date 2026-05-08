const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    resetPasswordToken: String,
resetPasswordExpire: Date,
    role: {
      type: String,
      enum: ["student", "recruiter", "admin"],
      default: "student",
    },
     status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    bio: {
  type: String,
  default: "",
},

    skills: {
      type: [String],
      default: [],
},
    profilePicture: {
      type: String,
      default: "",
},
savedJobs: [
  {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobPost',
    default: [],
  },
],
  },
  
  { timestamps: true }
);


userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
