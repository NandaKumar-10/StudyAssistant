const mongoose = require("mongoose");

const quizSessionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    topicId: { type: String, required: true },
    currentLevel: { type: Number, default: 1 },
    score: { type: Number, default: 0 },
    history: [{
        questionText: String,
        isCorrect: Boolean,
        level: Number
    }],
    completed: { type: Boolean, default: false }
}, { timestamps: true });

// TTL Index: Automatically delete documents 30 days (2592000 seconds) after createdAt
quizSessionSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });

module.exports = mongoose.model("QuizSession", quizSessionSchema);
