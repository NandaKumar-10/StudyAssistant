const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const User = require("../models/User");
const QuizSession = require("../models/QuizSession");
const ScheduledMeeting = require("../models/ScheduledMeeting");
const Resource = require("../models/Resource");
const ResourceRequest = require("../models/ResourceRequest");
const MentorProfile = require("../models/MentorProfile");
const StudentProfile = require("../models/StudentProfile");

// Guard: admin only
const adminOnly = (req, res, next) => {
    if (req.user.role !== "admin") return res.status(403).json({ message: "Admin only." });
    next();
};

// ─── 1. GET /api/admin/analytics ────────────────────────────────────────────
router.get("/analytics", protect, adminOnly, async (req, res) => {
    try {
        const users = await User.find().select("name email role createdAt").lean();

        const students = users.filter(u => u.role === "student");
        const mentors = users.filter(u => u.role === "mentor");

        // Aggregate quiz stats
        const allSessions = await QuizSession.find({ completed: true })
            .select("userId score questions topicId createdAt")
            .lean();

        const totalQuizzes = allSessions.length;
        const totalPoints = allSessions.reduce((a, s) => a + (s.score || 0), 0);
        const totalMaxPossible = allSessions.reduce((a, s) => a + (s.questions?.length || 0) * 10, 0);
        const platformAvgPct = totalMaxPossible > 0
            ? Math.round((totalPoints / totalMaxPossible) * 100) : 0;

        // Per-student quiz summary
        const quizCountByUser = {};
        const quizScoreByUser = {};
        for (const s of allSessions) {
            const uid = s.userId.toString();
            quizCountByUser[uid] = (quizCountByUser[uid] || 0) + 1;
            quizScoreByUser[uid] = (quizScoreByUser[uid] || 0) + (s.score || 0);
        }

        // Mentor meetings this month (for "recent activity")
        const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        const recentMeetings = await ScheduledMeeting.find({
            status: { $in: ["completed", "upcoming"] },
            createdAt: { $gte: startOfMonth }
        }).lean();

        const meetingsThisMonthByUser = {};
        for (const m of recentMeetings) {
            if (m.owner) {
                const oid = m.owner.toString();
                meetingsThisMonthByUser[oid] = (meetingsThisMonthByUser[oid] || 0) + 1;
            }
            if (m.participant) {
                const pid = m.participant.toString();
                meetingsThisMonthByUser[pid] = (meetingsThisMonthByUser[pid] || 0) + 1;
            }
        }

        // Total meetings from profile documents
        const [mentorProfiles, studentProfiles] = await Promise.all([
            MentorProfile.find().select("userId totalMeetings").lean(),
            StudentProfile.find().select("userId totalMeetings").lean(),
        ]);

        const totalMeetingsByUser = {};
        for (const p of [...mentorProfiles, ...studentProfiles]) {
            totalMeetingsByUser[p.userId.toString()] = p.totalMeetings || 0;
        }

        // Platform-wide total meetings
        const platformTotalMeetings = [...mentorProfiles, ...studentProfiles]
            .reduce((sum, p) => sum + (p.totalMeetings || 0), 0);

        const pendingRequests = await ResourceRequest.countDocuments({ status: "pending" });

        const usersWithStats = users.map(u => ({
            id: u._id.toString(),
            name: u.name,
            email: u.email,
            role: u.role,
            joinedAt: u.createdAt,
            quizCount: quizCountByUser[u._id.toString()] || 0,
            totalScore: quizScoreByUser[u._id.toString()] || 0,
            meetingsThisMonth: meetingsThisMonthByUser[u._id.toString()] || 0,
            totalMeetings: totalMeetingsByUser[u._id.toString()] || 0,
        }));

        res.json({
            summary: {
                totalUsers: users.length,
                totalStudents: students.length,
                totalMentors: mentors.length,
                totalQuizzes,
                platformAvgPct,
                pendingRequests,
                platformTotalMeetings,
            },
            users: usersWithStats,
        });
    } catch (err) {
        console.error("Admin analytics error:", err);
        res.status(500).json({ message: "Server error." });
    }
});

// ─── 2. GET /api/admin/resources ─────────────────────────────────────────────
router.get("/resources", protect, async (req, res) => {
    try {
        const resources = await Resource.find().sort({ createdAt: -1 }).lean();
        res.json(resources);
    } catch (err) {
        res.status(500).json({ message: "Server error." });
    }
});

// ─── 3. POST /api/admin/resources ────────────────────────────────────────────
router.post("/resources", protect, adminOnly, async (req, res) => {
    try {
        const { title, url, type, category, description } = req.body;
        if (!title || !url || !type) return res.status(400).json({ message: "title, url, type are required." });
        const resource = await Resource.create({ title, url, type, category, description, addedBy: req.user.id });
        res.status(201).json(resource);
    } catch (err) {
        res.status(500).json({ message: "Server error." });
    }
});

// ─── 4. DELETE /api/admin/resources/:id ──────────────────────────────────────
router.delete("/resources/:id", protect, adminOnly, async (req, res) => {
    try {
        const r = await Resource.findByIdAndDelete(req.params.id);
        if (!r) return res.status(404).json({ message: "Resource not found." });
        res.json({ message: "Resource deleted." });
    } catch (err) {
        res.status(500).json({ message: "Server error." });
    }
});

// ─── 5. POST /api/admin/requests (student submits) ───────────────────────────
router.post("/requests", protect, async (req, res) => {
    try {
        const { title, description, category } = req.body;
        if (!title) return res.status(400).json({ message: "title is required." });
        const rr = await ResourceRequest.create({
            userId: req.user.id,
            title,
            description,
            category: category || "Other",
        });
        res.status(201).json(rr);
    } catch (err) {
        res.status(500).json({ message: "Server error." });
    }
});

// ─── 6. GET /api/admin/requests/my (student fetches their own requests) ──────
router.get("/requests/my", protect, async (req, res) => {
    try {
        const requests = await ResourceRequest.find({ userId: req.user.id })
            .sort({ createdAt: -1 })
            .lean();
        res.json(requests);
    } catch (err) {
        res.status(500).json({ message: "Server error." });
    }
});

// ─── 7. GET /api/admin/requests (admin views all) ───────────────────────────
router.get("/requests", protect, adminOnly, async (req, res) => {
    try {
        const requests = await ResourceRequest.find()
            .sort({ createdAt: -1 })
            .populate("userId", "name email")
            .lean();
        res.json(requests);
    } catch (err) {
        res.status(500).json({ message: "Server error." });
    }
});

// ─── 8. PUT /api/admin/requests/:id (admin approves/rejects) ─────────────────
router.put("/requests/:id", protect, adminOnly, async (req, res) => {
    try {
        const { status, adminNote } = req.body;
        const rr = await ResourceRequest.findByIdAndUpdate(
            req.params.id,
            { status, adminNote: adminNote || "" },
            { new: true }
        ).populate("userId", "name email");
        if (!rr) return res.status(404).json({ message: "Request not found." });
        res.json(rr);
    } catch (err) {
        res.status(500).json({ message: "Server error." });
    }
});

module.exports = router;
