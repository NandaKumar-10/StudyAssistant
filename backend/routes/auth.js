const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const StudentProfile = require("../models/StudentProfile");
const MentorProfile = require("../models/MentorProfile");

// Helper to generate a JWT
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// ─── POST /api/auth/register ──────────────────────────────────────────────────
// Step 1: Create user account (name, email, phone, password, role)
router.post("/register", async (req, res) => {
    try {
        const { name, email, phoneNumber, password, role } = req.body;

        if (!name || !email || !phoneNumber || !password || !role) {
            return res.status(400).json({ message: "All fields are required." });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: "Email already in use." });
        }

        const user = await User.create({ name, email, phoneNumber, password, role });
        const token = generateToken(user._id, user.role);

        res.status(201).json({
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error during registration." });
    }
});

// ─── POST /api/auth/setup ─────────────────────────────────────────────────────
// Step 2: Save profile details to StudentProfile or MentorProfile
router.post("/setup", async (req, res) => {
    try {
        const { userId, role, about, skills, education, experience, languages, linkedIn, github, portfolio, idCardUrl } = req.body;

        if (!userId || !role) {
            return res.status(400).json({ message: "userId and role are required." });
        }

        let profile;
        if (role === "mentor") {
            profile = await MentorProfile.create({
                userId, about, skills, education, experience, languages, linkedIn, github, portfolio, idCardUrl,
            });
        } else {
            profile = await StudentProfile.create({
                userId, about, skills, education, languages, linkedIn, github, portfolio,
            });
        }

        res.status(201).json({ message: "Profile setup complete.", profile });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error during profile setup." });
    }
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required." });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const token = generateToken(user._id, user.role);

        res.json({
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error during login." });
    }
});

module.exports = router;
