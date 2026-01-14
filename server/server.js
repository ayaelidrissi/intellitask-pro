require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Task = require('./models/Task');

const app = express();

// --- Middleware ---
app.use(express.json());
app.use(cors());

// --- Database Connection ---
// We use .trim() to prevent "Invalid Scheme" errors from hidden spaces
const mongoURI = process.env.MONGO_URI ? process.env.MONGO_URI.trim() : null;

if (!mongoURI) {
    console.error("❌ ERROR: MONGO_URI is missing in .env file!");
    process.exit(1);
}

mongoose.connect(mongoURI)
    .then(() => console.log("✅ Smart Engine: Database Connected"))
    .catch(err => console.error("❌ Database Connection Failed:", err.message));

// --- API Routes ---

/**
 * @route   GET /tasks
 * @desc    Get all tasks sorted by most recent
 */
app.get('/tasks', async (req, res) => {
    try {
        const tasks = await Task.find().sort({ createdAt: -1 });
        res.status(200).json(tasks);
    } catch (err) {
        res.status(500).json({ error: "Fetch failed" });
    }
});

/**
 * @route   POST /tasks
 * @desc    Deploy a new task with custom priority
 */
app.post('/tasks', async (req, res) => {
    try {
        const { title, priority } = req.body;
        if (!title) return res.status(400).json({ error: "Mission objective required" });

        const newTask = new Task({
            title,
            priority: priority || 'Medium',
            status: 'To-Do' // Initial state
        });

        const savedTask = await newTask.save();
        res.status(201).json(savedTask);
    } catch (err) {
        res.status(500).json({ error: "Task deployment failed" });
    }
});

/**
 * @route   PUT /tasks/:id
 * @desc    Update status (To-Do -> In Progress -> Done)
 */
app.put('/tasks/:id', async (req, res) => {
    try {
        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );
        if (!updatedTask) return res.status(404).json({ error: "Task not found" });
        res.status(200).json(updatedTask);
    } catch (err) {
        res.status(400).json({ error: "Update failed" });
    }
});

/**
 * @route   DELETE /tasks/:id
 * @desc    Permanently terminate a task
 */
app.delete('/tasks/:id', async (req, res) => {
    try {
        const deleted = await Task.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ error: "Task not found" });
        res.status(200).json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "Termination failed" });
    }
});

// --- Start Engine ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 IntelliTask Engine active on http://localhost:${PORT}`);
});