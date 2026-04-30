const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const { protect } = require("../middleware/authMiddleware");
const Meeting = require("../models/Meeting");
const Message = require("../models/message");
const ScheduledMeeting = require("../models/ScheduledMeeting");
const User = require("../models/User");
const MentorProfile = require("../models/MentorProfile");
const StudentProfile = require("../models/StudentProfile");

// ─── POST /api/meetings/create ─────────────────────────────────────────────────
// Creates a new unique meeting room; only authenticated users can do this
router.post("/create", protect, async (req, res) => {
    try {
        const { title } = req.body;
        const meetingId = crypto.randomUUID().slice(0, 13); // e.g. "a3f1c2d4-bb9e"
        const meeting = await Meeting.create({
            meetingId,
            title: title || "Study Session",
            owner: req.user._id,
            participants: [req.user._id],
        });
        res.status(201).json({ success: true, meeting });
    } catch (err) {
        console.error("Create meeting error:", err);
        res.status(500).json({ message: "Failed to create meeting." });
    }
});

// ─── POST /api/meetings/schedule ───────────────────────────────────────────────
// Schedule a meeting between two users
router.post("/schedule", protect, async (req, res) => {
    try {
        const { participantId, date, time, topic } = req.body;

        if (!participantId || !date || !time) {
            return res.status(400).json({ message: "Participant, date, and time are required." });
        }

        const meetingId = crypto.randomUUID().slice(0, 13);

        const scheduledMeeting = await ScheduledMeeting.create({
            owner: req.user._id,
            participant: participantId,
            date,
            time,
            topic: topic || "Study Session",
            meetingId,
            status: "upcoming"
        });

        res.status(201).json({ success: true, scheduledMeeting });
    } catch (err) {
        console.error("Schedule meeting error:", err);
        res.status(500).json({ message: "Failed to schedule meeting." });
    }
});

// ─── GET /api/meetings/scheduled ───────────────────────────────────────────────
// Get all scheduled meetings for the logged-in user
router.get("/scheduled", protect, async (req, res) => {
    try {
        const schedule = await ScheduledMeeting.find({
            $or: [
                { owner: req.user._id },
                { participant: req.user._id }
            ]
        })
            .populate("owner", "name avatar role")
            .populate("participant", "name avatar role")
            .sort({ date: 1, time: 1 });

        res.json({ schedule });
    } catch (err) {
        console.error("Fetch scheduled meetings error:", err);
        res.status(500).json({ message: "Failed to fetch scheduled meetings." });
    }
});

// ─── PUT /api/meetings/scheduled/:id/cancel ─────────────────────────────────────
router.put("/scheduled/:id/cancel", protect, async (req, res) => {
    try {
        const { reason } = req.body;
        const meeting = await ScheduledMeeting.findById(req.params.id);

        if (!meeting) {
            return res.status(404).json({ message: "Meeting not found" });
        }

        if (meeting.owner.toString() !== req.user.id && meeting.participant.toString() !== req.user.id) {
            return res.status(401).json({ message: "Not authorized to cancel this meeting" });
        }

        meeting.status = "cancelled";
        if (reason) {
            meeting.cancellationReason = reason;
        }

        await meeting.save();
        res.json({ meeting, message: "Meeting cancelled successfully" });
    } catch (err) {
        console.error("Cancel meeting error:", err);
        res.status(500).json({ message: "Failed to cancel meeting" });
    }
});

// ─── PUT /api/meetings/scheduled/:id/complete ────────────────────────────────
// Marks a meeting as completed and increments totalMeetings on both users' profiles
router.put("/scheduled/:id/complete", protect, async (req, res) => {
    try {
        const meeting = await ScheduledMeeting.findById(req.params.id);

        if (!meeting) {
            return res.status(404).json({ message: "Meeting not found" });
        }

        if (meeting.owner.toString() !== req.user.id && meeting.participant.toString() !== req.user.id) {
            return res.status(401).json({ message: "Not authorized to complete this meeting" });
        }

        if (meeting.status === "completed") {
            return res.status(400).json({ message: "Meeting already completed" });
        }

        meeting.status = "completed";
        await meeting.save();

        // Increment totalMeetings for both owner and participant
        const [ownerUser, participantUser] = await Promise.all([
            User.findById(meeting.owner).select("role"),
            User.findById(meeting.participant).select("role"),
        ]);

        const incrementProfile = async (userId, role) => {
            if (role === "mentor") {
                await MentorProfile.findOneAndUpdate(
                    { userId },
                    { $inc: { totalMeetings: 1 } },
                    { upsert: true, new: true, setDefaultsOnInsert: true }
                );
            } else if (role === "student") {
                await StudentProfile.findOneAndUpdate(
                    { userId },
                    { $inc: { totalMeetings: 1 } },
                    { upsert: true, new: true, setDefaultsOnInsert: true }
                );
            }
        };

        await Promise.all([
            incrementProfile(meeting.owner, ownerUser?.role),
            incrementProfile(meeting.participant, participantUser?.role),
        ]);

        res.json({ meeting, message: "Meeting marked as completed" });
    } catch (err) {
        console.error("Complete meeting error:", err);
        res.status(500).json({ message: "Failed to complete meeting" });
    }
});

// ─── GET /api/meetings ──────────────────────────────────────────────────────────

// Returns all meetings the logged-in user is owner or participant of
router.get("/", protect, async (req, res) => {
    try {
        const meetings = await Meeting.find({
            $or: [
                { owner: req.user._id },
                { participants: req.user._id }
            ]
        }).sort({ createdAt: -1 });
        res.json({ meetings });
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch meetings." });
    }
});

// ─── GET /api/meetings/:meetingId ───────────────────────────────────────────────
// Validates a meeting ID exists (used by join-by-ID flow)
router.get("/:meetingId", protect, async (req, res) => {
    try {
        // Look in both instant and scheduled meetings
        let meeting = await Meeting.findOne({ meetingId: req.params.meetingId });
        if (!meeting) {
            meeting = await ScheduledMeeting.findOne({ meetingId: req.params.meetingId });
        }

        if (!meeting) return res.status(404).json({ message: "Meeting not found." });
        res.json({ meeting });
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch meeting." });
    }
});

// ─── GET /api/meetings/:meetingId/messages ──────────────────────────────────────
// Returns message history for a room (REST fallback)
router.get("/:meetingId/messages", protect, async (req, res) => {
    try {
        const messages = await Message.find({ meetingId: req.params.meetingId })
            .sort({ timeStamp: 1 })
            .limit(100);
        res.json({ messages });
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch messages." });
    }
});

module.exports = router;
