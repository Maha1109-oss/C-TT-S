const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// MongoDB Connection (MongoDB Atlas URL-ah inga podanum)
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/collegetimetable";
mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected Successfully!"))
  .catch(err => console.log("DB Connection Error: ", err));

// Database Schema Design
const timetableSchema = new mongoose.Schema({
    uniqueId: { type: String, required: true, unique: true },
    college: String,
    department: String,
    section: String,
    masterSubjects: Array,
    masterLabs: Array,
    masterStaffs: Array,
    masterTimeSlots: Array,
    timetableData: Object,
    createdAt: { type: Date, default: Date.now }
});

const Timetable = mongoose.model('Timetable', timetableSchema);

// API 1: Save Timetable & Generate Unique ID
app.use(express.static(__dirname)); // To serve your HTML/CSS/JS frontend files directly

app.post('/api/save-timetable', async (req, res) => {
    try {
        const { college, department, section, masterSubjects, masterLabs, masterStaffs, masterTimeSlots, timetableData } = req.body;
        
        // Generate a short unique code (e.g., gce-cse-3rd-sem-xyz12)
        const randomString = Math.random().toString(36).substring(2, 8);
        const uniqueId = `${department.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}-${randomString}`;

        const newTimetable = new Timetable({
            uniqueId,
            college,
            department,
            section,
            masterSubjects,
            masterLabs,
            masterStaffs,
            masterTimeSlots,
            timetableData
        });

        await newTimetable.save();
        res.status(200).json({ success: true, uniqueId });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// API 2: Fetch Timetable using Unique ID for Public View
app.get('/api/timetable/:id', async (req, res) => {
    try {
        const data = await Timetable.findOne({ uniqueId: req.params.id });
        if (!data) {
            return res.status(404).json({ success: false, message: "Timetable not found!" });
        }
        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));