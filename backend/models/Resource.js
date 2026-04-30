const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        url: { type: String, required: true, trim: true },
        type: { type: String, enum: ["video", "book"], required: true },
        category: {
            type: String,
            enum: ["React", "JavaScript", "Python", "UI/UX", "Backend", "AI/ML", "Other"],
            default: "Other",
        },
        description: { type: String, trim: true, default: "" },
        addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Resource", resourceSchema);
