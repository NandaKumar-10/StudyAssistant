const mongoose = require("mongoose");

const quizQuestionSchema = new mongoose.Schema({
    topicId: { type: String, required: true },
    level: { type: Number, required: true },
    questionText: { type: String, required: true },
    options: { type: [String], required: true },
    correctAnswer: { type: Number, required: true },
    source: { type: String, default: "seed" } // "seed" or "ai" or "ai_content"
}, { timestamps: true });

// TTL Index: Automatically delete documents 30 days (2592000 seconds) after createdAt
quizQuestionSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });

module.exports = mongoose.model("QuizQuestion", quizQuestionSchema);
