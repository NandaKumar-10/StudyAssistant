const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const { protect } = require("../middleware/authMiddleware");
const Meeting = require("../models/Meeting");
const Message = require("../models/message");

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
        const meeting = await Meeting.findOne({ meetingId: req.params.meetingId });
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
