const mongoose = require("mongoose");

const answerSchema = new mongoose.Schema({
    questionText: { type: String },
    answerIndex: { type: Number },
}, { _id: false });

const historySchema = new mongoose.Schema({
    questionText: String,
    options: [String],
    correctAnswer: Number,
    userAnswer: Number,
    skill: String,
    isCorrect: Boolean,
}, { _id: false });

const mentorQuizSessionSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        quizId: { type: mongoose.Schema.Types.ObjectId, ref: "MentorQuiz", required: true },
        answers: [answerSchema],
        score: { type: Number, default: 0 },
        history: [historySchema],
        completed: { type: Boolean, default: false },
    },
    { timestamps: true }
);

module.exports = mongoose.model("MentorQuizSession", mentorQuizSessionSchema);
