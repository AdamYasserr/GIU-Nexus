import mongoose from "mongoose";
const userSchema = new mongoose.Schema(
{
name: {
type: String,
required: true,
trim: true,
},
email: {
type: String,
required: true,
unique: true,
lowercase: true,
trim: true,
},
password: {
type: String,
required: true,
},
role: {
type: String,
enum: ["jobSeeker", "recruiter", "admin"],
default: "jobSeeker",
},
profilePicture: {
type: String,
default: null,
},
bio: {
type: String,
default: "",
  },
skills: {
type: [String],
default: [],
},
  
status: {
type: String,
enum: ["pending", "approved", "rejected"],
default: "pending",
},
},
{ Lmestamps: true }
);
export default mongoose.model("User", userSchema);
