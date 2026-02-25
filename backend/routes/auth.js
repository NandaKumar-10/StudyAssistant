const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const User = require("../models/User");
const StudentProfile = require("../models/StudentProfile");
const MentorProfile = require("../models/MentorProfile");

// Generate JWT
const generateToken = (id, role, name, email) => {
    return jwt.sign(
        { id, role, name, email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// ─── REGISTER ─────────────────────────────────────
router.post("/register", async (req, res) => {
    try {
        const { name, email, phoneNumber, password, role } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({ message: "Required fields missing." });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: "Email already in use." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            phoneNumber,
            password: hashedPassword,
            role
        });

        const token = generateToken(user._id, user.role, user.name, user.email);

        res.status(201).json({
            message: "Account created successfully.",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (err) {
        console.error("Register error:", err);
        res.status(500).json({ message: "Server error during registration." });
    }
});

// ─── PROFILE SETUP ─────────────────────────────────────
router.post("/setup", async (req, res) => {
    try {
        const {
            userId,
            role,
            about,
            skills,
            education,
            experience,
            languages,
            linkedIn,
            github,
            portfolio,
            idCardUrl,
            topicsToTeach,
            topicsToLearn,
            bio,
        } = req.body;

        if (!userId || !role) {
            return res.status(400).json({ message: "userId and role are required." });
        }

        let profile;

        if (role === "mentor") {
            profile = await MentorProfile.create({
                userId,
                about,
                skills,
                education,
                experience,
                languages,
                linkedIn,
                github,
                portfolio,
                idCardUrl,
                topicsToTeach: topicsToTeach || [],
                bio: bio || '',
            });
        } else {
            profile = await StudentProfile.create({
                userId,
                about,
                skills,
                education,
                languages,
                linkedIn,
                github,
                portfolio,
                topicsToTeach: topicsToTeach || [],
                topicsToLearn: topicsToLearn || [],
                bio: bio || '',
            });
        }

        res.status(201).json({
            message: "Profile setup complete.",
            profile
        });

    } catch (err) {
        console.error("Setup error:", err);
        res.status(500).json({ message: "Server error during profile setup." });
    }
});

// ─── LOGIN ─────────────────────────────────────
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

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const token = generateToken(user._id, user.role, user.name, user.email);

        res.status(200).json({
            message: "Login successful.",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ message: "Server error during login." });
    }
});

module.exports = router;