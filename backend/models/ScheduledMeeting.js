const mongoose = require("mongoose");

const scheduledMeetingSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        participant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        date: {
            type: String, // format: YYYY-MM-DD or readable string
            required: true,
        },
        time: {
            type: String, // format: HH:MM AM/PM
            required: true,
        },
        topic: {
            type: String,
            default: "Study Session",
        },
        meetingId: {
            type: String, // 13-character UUID for joining
            required: true,
            unique: true,
        },
        status: {
            type: String,
            enum: ["upcoming", "completed", "cancelled"],
            default: "upcoming",
        },
        cancellationReason: {
            type: String,
            default: "",
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("ScheduledMeeting", scheduledMeetingSchema);
