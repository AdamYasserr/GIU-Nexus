const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

// Load env (IMPORTANT: path to server/.env)
dotenv.config({ path: "./server/.env" });

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(express.json());

// Routes
app.use((req, res, next) => {
  console.log("REQUEST:", req.method, req.url);
  next();
});
const authRoutes = require("./routes/authRoutes");

app.use("/api/auth", authRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("API is running...");
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});