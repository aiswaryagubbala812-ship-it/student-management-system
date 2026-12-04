// ============================================
// STUDENTHUB - BACKEND - api/index.js
// Vercel + MongoDB + Express
// ============================================
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

// CORS - Frontend nundi request allow cheyadaniki
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());

// ============================================
// MONGODB CONNECTION
// ============================================
// IKKADA NEE MONGODB ATLAS URI PETTU
const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/studenthub?retryWrites=true&w=majority";

let isConnected = false;

async function connectDB() {
  if (isConnected) return;
  try {
    await mongoose.connect(MONGO_URI);
    isConnected = true;
    console.log("MongoDB Connected");
  } catch (err) {
    console.log("MongoDB Error:", err.message);
  }
}

// Prathi request ki DB connect ayyela chudu
app.use(async (req, res, next) => {
  await connectDB();
  next();
});

// ============================================
// STUDENT MODEL
// ============================================
const Student = mongoose.models.Student || mongoose.model('Student', new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  course: { type: String, required: true },
  status: { type: String, default: "Active" }
}, { timestamps: true }));

// ============================================
// ROUTES
// ============================================

// Test Route - Backend pani chesthundho ledho chudataniki
app.get('/', (req, res) => {
  res.json({ message: "Backend is running! StudentHub API is LIVE" });
});

app.get('/api/students', async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/students/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ error: "Student not found" });
    res.json(student);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/students', async (req, res) => {
  try {
    const { name, email, phone, course, status } = req.body;
    if (!name || !email || !phone || !course) {
      return res.status(400).json({ error: "Please fill all fields" });
    }
    const existing = await Student.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ error: "This email already exists" });
    }
    const student = new Student({ name, email, phone, course, status: status || "Active" });
    await student.save();
    res.status(201).json(student);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/api/students/:id', async (req, res) => {
  try {
    const updated = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ error: "Student not found" });
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: "Student deleted successfully" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


module.exports = app;