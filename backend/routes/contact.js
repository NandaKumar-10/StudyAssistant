const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const Contact = require("../models/Contact");
const User = require("../models/User");
const MentorProfile = require("../models/MentorProfile");
const StudentProfile = require("../models/StudentProfile");

// ─── Helper: build enriched contact object ─────────────────────────────────────
async function buildContact(contactDoc) {
    const u = await User.findById(contactDoc.contactUserId, "name email role");
    if (!u) return null;

    let bio = "";
    if (u.role === "mentor") {
        const p = await MentorProfile.findOne({ userId: u._id }, "bio");
        bio = p?.bio || "";
    } else {
        const p = await StudentProfile.findOne({ userId: u._id }, "bio");
        bio = p?.bio || "";
    }

    const initials = u.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

    return {
        id: u._id.toString(),
        name: u.name,
        username: `@${u.email.split("@")[0]}`,
        role: u.role,
        avatar: initials,
        bio,
        lastMessage: "",
        time: "",
        unread: 0,
        blocked: contactDoc.blocked ?? false,
    };
}

// ─── POST /api/contact/add ─────────────────────────────────────────────────────
// Adds BOTH directions so both users appear in each other's Chats list
router.post("/add", protect, async (req, res) => {
    try {
        const { contactUserId } = req.body;
        const userId = req.user._id;

        if (!contactUserId) {
            return res.status(400).json({ message: "contactUserId is required." });
        }
        if (contactUserId === userId.toString()) {
            return res.status(400).json({ message: "You cannot add yourself." });
        }

        // A → B
        await Contact.findOneAndUpdate(
            { userId, contactUserId },
            { userId, contactUserId },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        // B → A (mutual — the other person also gets the contact)
        await Contact.findOneAndUpdate(
            { userId: contactUserId, contactUserId: userId },
            { userId: contactUserId, contactUserId: userId },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        res.json({ message: "Contact added (mutual)." });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to add contact." });
    }
});

// ─── GET /api/contact/list ─────────────────────────────────────────────────────
router.get("/list", protect, async (req, res) => {
    try {
        const { _id: userId } = req.user;
        const contacts = await Contact.find({ userId });

        const enriched = await Promise.all(contacts.map(buildContact));
        res.json(enriched.filter(Boolean));
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch contacts." });
    }
});

// ─── PUT /api/contact/block/:contactUserId ─────────────────────────────────────
// Toggle block state for the logged-in user's relationship with contactUserId
router.put("/block/:contactUserId", protect, async (req, res) => {
    try {
        const { _id: userId } = req.user;
        const { contactUserId } = req.params;

        const contact = await Contact.findOne({ userId, contactUserId });
        if (!contact) {
            return res.status(404).json({ message: "Contact not found." });
        }

        contact.blocked = !contact.blocked;
        await contact.save();

        res.json({ blocked: contact.blocked });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to update block status." });
    }
});

// ─── GET /api/contact/my-students ──────────────────────────────────────────────
// Fetch students attached to the current mentor
router.get("/my-students", protect, async (req, res) => {
    try {
        const { _id: userId, role } = req.user;

        if (role !== "mentor") {
            return res.status(403).json({ message: "Only mentors can access this route." });
        }

        const contacts = await Contact.find({ userId });

        const students = await Promise.all(
            contacts.map(async (contactDoc) => {
                const u = await User.findById(contactDoc.contactUserId, "name email role");
                if (!u || u.role !== "student") return null;

                const initials = u.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2);

                // Provide sensible defaults since deep analytics models don't exist yet
                // For a highly robust app, these would query Progress/Score/Attendance models.
                return {
                    id: u._id.toString(),
                    name: u.name,
                    email: u.email,
                    grade: "A", // Default mock
                    attendance: 100, // Default mock
                    coursesCompleted: 0, // Default mock
                    learningHours: 0, // Default mock
                    avatar: initials
                };
            })
        );

        // Return valid non-null students
        res.json(students.filter(Boolean));
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch student connections." });
    }
});

module.exports = router;
