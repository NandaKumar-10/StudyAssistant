const mongoose = require("mongoose");

const studentProfileSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
        about: { type: String, default: "" },
        skills: { type: [String], default: [] },
        education: { type: String, default: "" },
        languages: { type: [String], default: [] },
        linkedIn: { type: String, default: "" },
        github: { type: String, default: "" },
        portfolio: { type: String, default: "" },
        topicsToTeach: { type: [String], default: [] },
        topicsToLearn: { type: [String], default: [] },
        totalMeetings: { type: Number, default: 0 },
        bio: { type: String, default: "" },
    },
    { timestamps: true }
);

module.exports = mongoose.model("StudentProfile", studentProfileSchema);
