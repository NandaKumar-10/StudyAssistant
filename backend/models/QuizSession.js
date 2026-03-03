const mongoose = require("mongoose");

const quizSessionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    topicId: { type: String, required: true },
    score: { type: Number, default: 0 },

    // Stores all questions (with correct answers) for server-side validation at submit time.
    // These are NOT returned to the client on /start.
    questions: [{
        questionText: String,
        options: [String],
        correctAnswer: Number,
        skill: String,
        explanation: String,
    }],

    // Populated after /submit — full review data for the result screen
    history: [{
        questionText: String,
        options: [String],
        correctAnswer: Number,
        userAnswer: Number,
        skill: String,
        explanation: String,
        isCorrect: Boolean,
    }],

    // Score per skill (e.g. { problem_solving: 20, syntax: 10 })
    skillScores: { type: Map, of: Number, default: {} },

    completed: { type: Boolean, default: false }
}, { timestamps: true });

// TTL Index: Automatically delete documents 30 days after createdAt
quizSessionSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });

module.exports = mongoose.model("QuizSession", quizSessionSchema);
