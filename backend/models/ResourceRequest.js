const mongoose = require("mongoose");

const resourceRequestSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        title: { type: String, required: true, trim: true },
        description: { type: String, trim: true, default: "" },
        category: {
            type: String,
            enum: ["React", "JavaScript", "Python", "UI/UX", "Backend", "AI/ML", "Other"],
            default: "Other",
        },
        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending",
        },
        adminNote: { type: String, default: "" },
    },
    { timestamps: true }
);

module.exports = mongoose.model("ResourceRequest", resourceRequestSchema);
