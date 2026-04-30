const mongoose = require("mongoose");

const quizQuestionSchema = new mongoose.Schema({
    topicId: { type: String, required: true },
    skill: { type: String, required: true }, // replaced: level
    questionText: { type: String, required: true },
    options: { type: [String], required: true },
    correctAnswer: { type: Number, required: true },
    explanation: { type: String, default: "" },
    source: { type: String, default: "seed" } // "seed" or "ai"
}, { timestamps: true });

module.exports = mongoose.model("QuizQuestion", quizQuestionSchema);
