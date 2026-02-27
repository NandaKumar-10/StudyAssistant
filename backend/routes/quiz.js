const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const QuizSession = require("../models/QuizSession");
const QuizQuestion = require("../models/QuizQuestion");
const { generateQuestion } = require("../gemini");

// Helper to calculate score or evaluate an answer based on what exists in the model
const evaluateAnswer = async (questionText, answerIndex, topicId) => {
    const question = await QuizQuestion.findOne({ questionText, topicId });
    if (!question) return false;
    return question.correctAnswer === answerIndex;
};

// 1. Start a new quiz session
// POST /api/quiz/start
router.post("/start", protect, async (req, res) => {
    try {
        const { topicId } = req.body;
        if (!topicId) return res.status(400).json({ message: "Topic ID required" });

        // Create new session
        const session = new QuizSession({
            userId: req.user.id,
            topicId,
            currentLevel: 1,
            score: 0,
            history: [],
            completed: false
        });
        await session.save();

        // Get first question (Level 1)
        let firstQ = await generateQuestion(topicId, 1, []);

        // Fallback to internal DB if generation fails (e.g. no Gemini API key)
        if (!firstQ) {
            const seedQuestions = await QuizQuestion.find({ topicId, level: 1 });
            if (seedQuestions.length > 0) {
                // Randomly select one
                const randQ = seedQuestions[Math.floor(Math.random() * seedQuestions.length)];
                firstQ = {
                    questionText: randQ.questionText,
                    options: randQ.options,
                    correctAnswer: randQ.correctAnswer,
                    level: 1,
                    source: "seed"
                };
            }
        }

        if (!firstQ) {
            return res.status(500).json({ message: "Could not generate or find questions for this topic." });
        }

        // Return question but hide the correctAnswer
        res.json({
            sessionId: session._id,
            question: {
                questionText: firstQ.questionText,
                options: firstQ.options,
                level: firstQ.level
            }
        });
    } catch (err) {
        console.error("Error starting quiz:", err);
        res.status(500).json({ message: "Server error starting quiz" });
    }
});

// 2. Submit an answer and get next question OR results
// POST /api/quiz/answer
router.post("/answer", protect, async (req, res) => {
    try {
        const { sessionId, questionText, answerIndex } = req.body;

        const session = await QuizSession.findOne({
            _id: sessionId,
            userId: req.user.id,
            completed: false
        });

        if (!session) {
            return res.status(404).json({ message: "Active quiz session not found" });
        }

        // Verify the user's answer
        const isCorrect = await evaluateAnswer(questionText, answerIndex, session.topicId);

        // Update score & log history
        if (isCorrect) session.score += 10;

        session.history.push({
            questionText,
            isCorrect,
            level: session.currentLevel
        });

        // Adapt difficulty
        if (isCorrect && session.currentLevel < 5) session.currentLevel++;
        else if (!isCorrect && session.currentLevel > 1) session.currentLevel--;

        // Determine if quiz is done
        const MAX_QUESTIONS = 10;

        if (session.history.length >= MAX_QUESTIONS) {
            session.completed = true;
            await session.save();
            return res.json({
                completed: true,
                message: "Quiz finished",
                finalScore: session.score,
                history: session.history
            });
        }

        await session.save();

        // Get the next question
        const usedQuestions = session.history.map(h => h.questionText);

        // Build context about the user's previous answer for the AI
        const prevQ = await QuizQuestion.findOne({ questionText, topicId: session.topicId });
        let previousResult = null;
        if (prevQ) {
            previousResult = {
                questionText: questionText,
                isCorrect: isCorrect,
                userAnswerText: prevQ.options[answerIndex] || "Unknown",
                correctAnswerText: prevQ.options[prevQ.correctAnswer] || "Unknown"
            };
        }

        let nextQ = await generateQuestion(session.topicId, session.currentLevel, usedQuestions, previousResult);

        // Fallback to internal DB
        if (!nextQ) {
            const seedQuestions = await QuizQuestion.find({
                topicId: session.topicId,
                level: session.currentLevel,
                questionText: { $nin: usedQuestions }
            });

            if (seedQuestions.length > 0) {
                const randQ = seedQuestions[Math.floor(Math.random() * seedQuestions.length)];
                nextQ = {
                    questionText: randQ.questionText,
                    options: randQ.options,
                    correctAnswer: randQ.correctAnswer,
                    level: session.currentLevel,
                    source: "seed"
                };
            }
        }

        // If even the DB ran out of questions for this level, just terminate the quiz early
        if (!nextQ) {
            session.completed = true;
            await session.save();
            return res.json({
                completed: true,
                message: "No more questions available",
                finalScore: session.score,
                history: session.history
            });
        }

        // Output answer result AND the next question
        res.json({
            completed: false,
            previousResult: {
                isCorrect,
                correctAnswerWas: "Evaluated internally" // Prevent cheating on frontend by not returning it unless finished
            },
            question: {
                questionText: nextQ.questionText,
                options: nextQ.options,
                level: nextQ.level
            }
        });
    } catch (err) {
        console.error("Error submitting answer:", err);
        res.status(500).json({ message: "Server error evaluating answer" });
    }
});

// 3. Get user's quiz history
// GET /api/quiz/history
router.get("/history", protect, async (req, res) => {
    try {
        const sessions = await QuizSession.find({ userId: req.user.id })
            .sort({ createdAt: -1 })
            .select("-__v"); // return all fields EXCEPT __v

        res.json(sessions);
    } catch (err) {
        console.error("Error fetching quiz history:", err);
        res.status(500).json({ message: "Server error fetching history" });
    }
});

module.exports = router;
