const mongoose = require("mongoose");

const mentorProfileSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
        about: { type: String, default: "" },
        skills: { type: [String], default: [] },
        education: { type: String, default: "" },
        experience: { type: Number, default: 0 },
        languages: { type: [String], default: [] },
        linkedIn: { type: String, default: "" },
        github: { type: String, default: "" },
        portfolio: { type: String, default: "" },
        topicsToTeach: { type: [String], default: [] },
        bio: { type: String, default: "" },
        idCardUrl: { type: String, default: "" },
        totalMeetings: { type: Number, default: 0 },
    },
    { timestamps: true }
);

module.exports = mongoose.model("MentorProfile", mentorProfileSchema);
