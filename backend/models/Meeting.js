const mongoose = require("mongoose");

const meetingSchema = new mongoose.Schema({
    meetingId: { type: String, unique: true, required: true },
    title: { type: String, default: "Meeting" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
}, { timestamps: true });

module.exports = mongoose.model("Meeting", meetingSchema);
