const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const MentorQuiz = require("../models/MentorQuiz");
const MentorQuizSession = require("../models/MentorQuizSession");

// ─── Helper: strip correct answers for client ───────────────────────────────
const stripAnswers = (questions) =>
    questions.map(({ questionText, options, skill }) => ({ questionText, options, skill }));

// ─── 1. POST /api/mentor-quiz/create  (mentor only) ────────────────────────
router.post("/create", protect, async (req, res) => {
    try {
        if (req.user.role !== "mentor") return res.status(403).json({ message: "Mentors only." });
        const { title, type, questions } = req.body;
        if (!title || !type) return res.status(400).json({ message: "title and type are required." });

        const quiz = await MentorQuiz.create({
            creatorId: req.user.id,
            title,
            type,
            questions: questions || [],
        });
        res.status(201).json(quiz);
    } catch (err) {
        console.error("Error creating mentor quiz:", err);
        res.status(500).json({ message: "Server error." });
    }
});

// ─── 2. GET /api/mentor-quiz/my  (mentor only) ─────────────────────────────
router.get("/my", protect, async (req, res) => {
    try {
        if (req.user.role !== "mentor") return res.status(403).json({ message: "Mentors only." });
        const quizzes = await MentorQuiz.find({ creatorId: req.user.id }).sort({ createdAt: -1 });
        res.json(quizzes);
    } catch (err) {
        console.error("Error fetching mentor quizzes:", err);
        res.status(500).json({ message: "Server error." });
    }
});

// ─── 3. PUT /api/mentor-quiz/:id  (mentor only) ────────────────────────────
router.put("/:id", protect, async (req, res) => {
    try {
        if (req.user.role !== "mentor") return res.status(403).json({ message: "Mentors only." });
        const quiz = await MentorQuiz.findOne({ _id: req.params.id, creatorId: req.user.id });
        if (!quiz) return res.status(404).json({ message: "Quiz not found." });

        const { title, questions } = req.body;
        if (title !== undefined) quiz.title = title;
        if (questions !== undefined) quiz.questions = questions;
        await quiz.save();
        res.json(quiz);
    } catch (err) {
        console.error("Error updating mentor quiz:", err);
        res.status(500).json({ message: "Server error." });
    }
});

// ─── 4. DELETE /api/mentor-quiz/:id  (mentor only) ─────────────────────────
router.delete("/:id", protect, async (req, res) => {
    try {
        if (req.user.role !== "mentor") return res.status(403).json({ message: "Mentors only." });
        const quiz = await MentorQuiz.findOneAndDelete({ _id: req.params.id, creatorId: req.user.id });
        if (!quiz) return res.status(404).json({ message: "Quiz not found." });
        res.json({ message: "Quiz deleted." });
    } catch (err) {
        console.error("Error deleting mentor quiz:", err);
        res.status(500).json({ message: "Server error." });
    }
});

// ─── 5. GET /api/mentor-quiz/join/:code  (any authenticated user) ───────────
router.get("/join/:code", protect, async (req, res) => {
    try {
        const quiz = await MentorQuiz.findOne({ code: req.params.code.toUpperCase() });
        if (!quiz) return res.status(404).json({ message: "No quiz found with that code." });

        res.json({
            quizId: quiz._id,
            title: quiz.title,
            type: quiz.type,
            code: quiz.code,
            questionCount: quiz.questions.length,
            questions: stripAnswers(quiz.questions),
        });
    } catch (err) {
        console.error("Error joining mentor quiz:", err);
        res.status(500).json({ message: "Server error." });
    }
});

// ─── 6. POST /api/mentor-quiz/submit  (any authenticated user) ─────────────
router.post("/submit", protect, async (req, res) => {
    try {
        const { quizId, answers } = req.body;
        if (!quizId || !Array.isArray(answers)) {
            return res.status(400).json({ message: "quizId and answers are required." });
        }

        const quiz = await MentorQuiz.findById(quizId);
        if (!quiz) return res.status(404).json({ message: "Quiz not found." });

        // Build lookup map
        const questionMap = new Map();
        quiz.questions.forEach((q) => questionMap.set(q.questionText, q));

        let totalScore = 0;
        const skillScores = {};
        const history = [];

        for (const answer of answers) {
            const stored = questionMap.get(answer.questionText);
            if (!stored) continue;

            const isCorrect = stored.correctAnswer === answer.answerIndex;
            const skill = stored.skill || "conceptual";

            if (isCorrect) {
                totalScore += 10;
                skillScores[skill] = (skillScores[skill] || 0) + 10;
            } else {
                if (skillScores[skill] === undefined) skillScores[skill] = 0;
            }

            history.push({
                questionText: stored.questionText,
                options: stored.options,
                correctAnswer: stored.correctAnswer,
                userAnswer: answer.answerIndex,
                skill,
                isCorrect,
            });
        }

        await MentorQuizSession.create({
            userId: req.user.id,
            quizId,
            answers,
            score: totalScore,
            history,
            completed: true,
        });

        res.json({
            completed: true,
            finalScore: totalScore,
            maxScore: history.length * 10,
            skillScores,
            history,
        });
    } catch (err) {
        console.error("Error submitting mentor quiz:", err);
        res.status(500).json({ message: "Server error." });
    }
});

module.exports = router;
