const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config({ path: "./server/.env" });

connectDB();

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("API is running...");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const mongoose = require("mongoose");

mongoose.connection.once("open", async () => {
  console.log("DB Ready");

  try {
    await mongoose.connection.db.collection("test").insertOne({
      message: "DB is working",
      createdAt: new Date(),
    });

    console.log("Test document inserted");
  } catch (err) {
    console.log("Insert error:", err.message);
  }
});