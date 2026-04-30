const express = require("express");
const router = express.Router();
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { protect } = require("../middleware/authMiddleware");

const SYSTEM_CONTEXT = `You are StudyBot, a friendly AI assistant built into the StudyAssistant platform — an ed-tech app designed for students.

You help students with:
- Career guidance: Recommend career paths, job roles, skills to learn, and how to break into various tech fields (software engineering, data science, UI/UX, cybersecurity, etc.)
- App navigation: Explain how to use features of StudyAssistant (Quizzes, Free Learning resources, connecting with mentors, scheduling, chats, etc.)
- Study advice: Tips on learning programming, preparing for interviews, building projects, and managing study time
- Technology questions: Explain concepts in React, JavaScript, Python, DSA, backend development, and other CS topics in simple terms
- Motivation & mindset: Encourage students, help them set goals, and deal with imposter syndrome

Keep responses concise, clear, and encouraging. Use bullet points or numbered lists when helpful.
If a question is completely off-topic (not related to education, tech, careers, or the app), politely redirect the student back to topics you can help with.
Always be warm, supportive, and student-friendly. Understood?`;

// Priming exchange injected at the start of every chat so Gemini knows its role
const PRIMING_HISTORY = [
    { role: "user", parts: [{ text: SYSTEM_CONTEXT }] },
    { role: "model", parts: [{ text: "Understood! I'm StudyBot, your friendly study and career assistant. I'm ready to help students with career guidance, tech concepts, interview prep, app navigation, and more. What would you like to know?" }] },
];

router.post("/chat", protect, async (req, res) => {
    try {
        const { message, history = [] } = req.body;

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({ message: "Message is required." });
        }

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return res.status(500).json({ message: "AI service not configured." });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        // Priming history + actual conversation history from the client
        const geminiHistory = [
            ...PRIMING_HISTORY,
            ...history.map((h) => ({
                role: h.role,
                parts: [{ text: h.text }],
            })),
        ];

        const chat = model.startChat({ history: geminiHistory });
        const result = await chat.sendMessage(message.trim());
        const reply = result.response.text();

        return res.json({ reply });
    } catch (err) {
        console.error("Chatbot error:", err.message);
        return res.status(500).json({ message: "Failed to get a response. Please try again." });
    }
});

module.exports = router;
