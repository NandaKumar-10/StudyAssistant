const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const QuizSession = require("../models/QuizSession");
const QuizQuestion = require("../models/QuizQuestion");
const { generateQuizBatch } = require("../gemini");

const BATCH_SIZE = 12; // Number of questions per quiz

// ─── Helper: build a fallback question set from seeded DB ──────────────────────
async function getFallbackQuestions(topicId, count) {
    const questions = await QuizQuestion.find({ topicId }).lean();
    if (questions.length === 0) return null;

    // Shuffle and take 'count' questions
    const shuffled = questions.sort(() => Math.random() - 0.5).slice(0, count);
    return shuffled.map((q) => ({
        questionText: q.questionText,
        options: q.options,
        correctAnswer: q.correctAnswer,
        skill: q.skill || "conceptual",
        explanation: q.explanation || "",
    }));
}

// ─── 1. POST /api/quiz/start ────────────────────────────────────────────────────
// Generates all questions at once and returns them (without correct answers).
// Stores the full question data (with answers) in the session for later validation.
router.post("/start", protect, async (req, res) => {
    try {
        const { topicId } = req.body;
        if (!topicId) return res.status(400).json({ message: "Topic ID required" });

        // Generate full batch via Gemini; fall back to DB seeds if unavailable
        let questions = await generateQuizBatch(topicId, BATCH_SIZE);

        if (!questions || questions.length === 0) {
            questions = await getFallbackQuestions(topicId, BATCH_SIZE);
        }

        if (!questions || questions.length === 0) {
            return res.status(500).json({ message: "Could not generate or find questions for this topic." });
        }

        // Create session storing full question data (incl. correct answers) for validation
        const session = await QuizSession.create({
            userId: req.user.id,
            topicId,
            score: 0,
            questions, // stored server-side for answer validation at submit time
            history: [],
            skillScores: {},
            completed: false,
        });

        // Return questions to client — STRIP correctAnswer and explanation to prevent cheating
        const clientQuestions = questions.map((q) => ({
            questionText: q.questionText,
            options: q.options,
            skill: q.skill,
        }));

        res.json({
            sessionId: session._id,
            questions: clientQuestions,
            totalQuestions: questions.length,
        });
    } catch (err) {
        console.error("Error starting quiz:", err);
        res.status(500).json({ message: "Server error starting quiz" });
    }
});

// ─── 2. POST /api/quiz/submit ───────────────────────────────────────────────────
// Receives all user answers at once, scores them, and returns the full review.
router.post("/submit", protect, async (req, res) => {
    try {
        const { sessionId, answers } = req.body;
        // answers: [{ questionText: string, answerIndex: number }]

        if (!sessionId || !Array.isArray(answers) || answers.length === 0) {
            return res.status(400).json({ message: "sessionId and answers are required" });
        }

        const session = await QuizSession.findOne({
            _id: sessionId,
            userId: req.user.id,
            completed: false,
        });

        if (!session) {
            return res.status(404).json({ message: "Active quiz session not found" });
        }

        // Build a quick lookup map from questionText → storedQuestion
        const questionMap = new Map();
        session.questions.forEach((q) => {
            questionMap.set(q.questionText, q);
        });

        let totalScore = 0;
        const skillScores = {};
        const history = [];

        for (const answer of answers) {
            const stored = questionMap.get(answer.questionText);
            if (!stored) continue; // Skip unknown questions

            const isCorrect = stored.correctAnswer === answer.answerIndex;
            const skill = stored.skill;

            if (isCorrect) {
                totalScore += 10;
                skillScores[skill] = (skillScores[skill] || 0) + 10;
            } else {
                // Still initialise the skill in the map so it shows in the breakdown
                if (skillScores[skill] === undefined) skillScores[skill] = 0;
            }

            history.push({
                questionText: stored.questionText,
                options: stored.options,
                correctAnswer: stored.correctAnswer,
                userAnswer: answer.answerIndex,
                skill,
                explanation: stored.explanation,
                isCorrect,
            });
        }

        // Persist results
        session.score = totalScore;
        session.skillScores = skillScores;
        session.history = history;
        session.completed = true;
        await session.save();

        res.json({
            completed: true,
            finalScore: totalScore,
            maxScore: history.length * 10,
            skillScores,
            history, // full review data: options, correctAnswer, userAnswer, explanation
        });
    } catch (err) {
        console.error("Error submitting quiz:", err);
        res.status(500).json({ message: "Server error submitting quiz" });
    }
});

// ─── 3. GET /api/quiz/history ───────────────────────────────────────────────────
// Returns all completed sessions for the logged-in user.
router.get("/history", protect, async (req, res) => {
    try {
        const sessions = await QuizSession.find({ userId: req.user.id })
            .sort({ createdAt: -1 })
            .select("-questions -__v"); // omit raw server-only question data

        res.json(sessions);
    } catch (err) {
        console.error("Error fetching quiz history:", err);
        res.status(500).json({ message: "Server error fetching history" });
    }
});

module.exports = router;
