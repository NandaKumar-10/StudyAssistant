const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const User = require("../models/User");
const StudentProfile = require("../models/StudentProfile");
const MentorProfile = require("../models/MentorProfile");

// ─── GET /api/user/me ─────────────────────────────────────────────────────────
// Returns merged User + StudentProfile/MentorProfile for the logged-in user
router.get("/me", protect, async (req, res) => {
    try {
        const { _id, name, email, phoneNumber, role } = req.user;

        let profile = null;
        if (role === "mentor") {
            profile = await MentorProfile.findOne({ userId: _id });
        } else {
            profile = await StudentProfile.findOne({ userId: _id });
        }

        res.json({
            id: _id,
            name,
            email,
            phoneNumber,
            role,
            ...(profile ? profile.toObject() : {}),
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch user data." });
    }
});

// ─── PUT /api/user/me ─────────────────────────────────────────────────────────
// Updates User base fields + StudentProfile/MentorProfile
router.put("/me", protect, async (req, res) => {
    try {
        const { _id, role } = req.user;
        const { name, phoneNumber, about, skills, education, experience, languages, linkedIn, github, portfolio } = req.body;

        // Update base User fields (name, phone)
        await User.findByIdAndUpdate(_id, { name, phoneNumber });

        // Update profile
        const profileData = { about, skills, education, languages, linkedIn, github, portfolio };
        if (role === "mentor") {
            await MentorProfile.findOneAndUpdate(
                { userId: _id },
                { ...profileData, experience },
                { upsert: true, returnDocument: 'after' }
            );
        } else {
            await StudentProfile.findOneAndUpdate(
                { userId: _id },
                profileData,
                { upsert: true, returnDocument: 'after' }
            );
        }

        res.json({ message: "Profile updated successfully." });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to update profile." });
    }
});

// ─── GET /api/user/all ────────────────────────────────────────────────────────
// Returns all users (students and mentors) with basic info
router.get("/all", protect, async (req, res) => {
    try {
        const users = await User.find({}, "name email role");

        const formattedUsers = users.map(u => ({
            id: u._id,
            name: u.name,
            username: `@${u.email.split('@')[0]}`,
            role: u.role,
        }));

        res.json(formattedUsers);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch users." });
    }
});

module.exports = router;
