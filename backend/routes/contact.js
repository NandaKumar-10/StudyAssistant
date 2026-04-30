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
// Fetch students attached to the current mentor with real analytics
router.get("/my-students", protect, async (req, res) => {
    try {
        const { _id: userId, role } = req.user;

        if (role !== "mentor") {
            return res.status(403).json({ message: "Only mentors can access this route." });
        }

        const QuizSession = require("../models/QuizSession");
        const ScheduledMeeting = require("../models/ScheduledMeeting");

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

                // ── Quiz analytics ──────────────────────────────────────────
                const sessions = await QuizSession.find({
                    userId: u._id,
                    completed: true,
                }).select("score questions skillScores createdAt topicId").lean();

                const totalQuizzes = sessions.length;
                const totalScore = sessions.reduce((acc, s) => acc + (s.score || 0), 0);
                const maxPossible = sessions.reduce((acc, s) => acc + (s.questions?.length || 0) * 10, 0);
                const avgPercent = maxPossible > 0
                    ? Math.round((totalScore / maxPossible) * 100)
                    : null;

                // Aggregate skill scores across all sessions
                const skillTotals = {};
                const skillCounts = {};
                for (const s of sessions) {
                    if (s.skillScores) {
                        for (const [skill, pts] of Object.entries(s.skillScores)) {
                            skillTotals[skill] = (skillTotals[skill] || 0) + pts;
                            skillCounts[skill] = (skillCounts[skill] || 0) + 1;
                        }
                    }
                }
                const skillBreakdown = Object.entries(skillTotals).map(([skill, pts]) => ({
                    skill,
                    totalPoints: pts,
                    sessions: skillCounts[skill],
                })).sort((a, b) => b.totalPoints - a.totalPoints);

                // Most recent quiz sessions (last 5)
                const recentSessions = sessions
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                    .slice(0, 5)
                    .map(s => ({
                        topicId: s.topicId,
                        score: s.score,
                        total: (s.questions?.length || 0) * 10,
                        createdAt: s.createdAt,
                    }));

                // ── Meeting analytics ────────────────────────────────────────
                const meetingsAttended = await ScheduledMeeting.countDocuments({
                    $or: [
                        { owner: u._id },
                        { participant: u._id }
                    ],
                    status: "completed"
                });

                const upcomingMeetings = await ScheduledMeeting.countDocuments({
                    $or: [
                        { owner: u._id },
                        { participant: u._id }
                    ],
                    status: "upcoming"
                });

                return {
                    id: u._id.toString(),
                    name: u.name,
                    email: u.email,
                    avatar: initials,
                    quizStats: {
                        totalQuizzes,
                        avgPercent,
                        totalScore,
                        maxPossible,
                        recentSessions,
                        skillBreakdown,
                    },
                    meetingStats: {
                        attended: meetingsAttended,
                        upcoming: upcomingMeetings,
                    }
                };
            })
        );

        res.json(students.filter(Boolean));
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch student connections." });
    }
});

module.exports = router;
