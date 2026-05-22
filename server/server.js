const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();

app.use(cors({
  origin: "http://localhost:5175",
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

const authRoutes        = require("./routes/authRoutes");
const userRoutes        = require("./routes/userRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const profileRoutes     = require("./routes/profileRoutes");
const jobRoutes         = require("./routes/jobRoutes");
const statsRoutes       = require("./routes/statsRoutes");
const adminRoutes       = require("./routes/adminRoutes");
const recruiterRoutes   = require("./routes/recruiterRoutes");

app.use("/api/auth",             authRoutes);
app.use("/api/users",            userRoutes);
app.use("/api/v1/applications",  applicationRoutes);
app.use("/api/applications",     applicationRoutes);
app.use("/api/profile",          profileRoutes);
app.use("/api/recruiter",        recruiterRoutes);
app.use("/api/jobs",             jobRoutes);
app.use("/api/stats",            statsRoutes);
app.use("/api/admin",            adminRoutes);

app.get("/", (req, res) => res.send("API is running..."));

const { protect } = require("./middleware/auth");
app.get("/api/protected", protect, (req, res) => {
  res.json({ message: "Protected route accessed", user: req.user });
});

const errorHandler = require("./middleware/errorHandler");
app.use(errorHandler);

const PORT = process.env.PORT || 5050;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
