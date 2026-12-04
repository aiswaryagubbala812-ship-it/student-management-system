const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRouter = require("./routes/auth");
const notesRouter = require("./routes/notes");

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({
  origin: ["http://localhost:5173", "https://student-management-system-nine-sandy.vercel.app"],
  credentials: true
}));

// Routes
app.use("/user", authRouter);
app.use("/notes", notesRouter);

app.get("/check", (req, res) => {
  res.send("Backend is working!");
});

app.get("/", (req, res) => {
  res.send("Backend is running!");
});

// DB Connection - MONGO_URI lekapothe crash avvakunda
const DB_URL = process.env.MONGO_URI;
if (DB_URL) {
  mongoose.connect(DB_URL)
    .then(() => console.log("MongoDB Connected Successfully!"))
    .catch((err) => console.log("MongoDB Connection Failed:", err.message));
} else {
  console.log("MONGO_URI not found, skipping DB connection");
}

// Vercel kosam listen vaddu, export chalu!
if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;