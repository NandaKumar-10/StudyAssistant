/**
 * gemini.js
 * Helper that calls the Gemini API to generate a single adaptive quiz question.
 *
 * How to get your API Key:
 *  1. Visit https://aistudio.google.com/app/apikey
 *  2. Sign in with your Google account
 *  3. Click "Create API key"
 *  4. Copy the key and paste it into backend/.env as: GEMINI_API_KEY=your_key_here
 */

const { GoogleGenerativeAI } = require("@google/generative-ai");

const TOPIC_LABELS = {
    react: "React.js (hooks, component lifecycle, reconciliation, context, performance)",
    javascript: "JavaScript (ES6+, closures, async/await, prototypes, event loop, runtime)",
    css: "CSS & Web Design (flexbox, grid, specificity, animations, responsive design)",
    backend: "Backend & Node.js (REST APIs, Express, MongoDB, authentication, scalability)",
};

const LEVEL_DESC = {
    1: "absolute beginner — very basic, conceptual",
    2: "easy — foundational knowledge",
    3: "intermediate — practical understanding",
    4: "hard — requires deeper knowledge and nuance",
    5: "expert — advanced, tricky, or architecture-level",
};

/**
 * Generate one quiz question using Gemini.
 *
 * @param {string}   topicId        - "react" | "javascript" | "css" | "backend"
 * @param {number}   level          - 1–5
 * @param {string[]} usedQuestions  - Question texts already asked (to avoid repeats)
 * @returns {Promise<{ questionText, options, correctAnswer, level, source } | null>}
 */
async function generateQuestion(topicId, level, usedQuestions = [], previousResult = null) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY_HERE") {
        return null; // API key not configured — fall back to MongoDB
    }

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const avoidList =
            usedQuestions.length > 0
                ? `\nDo NOT ask any of these questions (already asked):\n${usedQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n")}`
                : "";

        const performanceContext = previousResult
            ? (previousResult.isCorrect
                ? `\nThe user correctly answered the previous question: "${previousResult.questionText}". Give them a slightly harder or different concept question.`
                : `\nThe user incorrectly answered the previous question: "${previousResult.questionText}" by guessing "${previousResult.userAnswerText}". The correct answer was "${previousResult.correctAnswerText}". Generate a question that tests a similar concept to help them learn from their mistake, but do NOT repeat the exact same question.`)
            : "";

        const prompt = `You are a quiz generator for a study platform.

Topic: ${TOPIC_LABELS[topicId] || topicId}
Difficulty: Level ${level} — ${LEVEL_DESC[level] || "intermediate"}
${performanceContext}${avoidList}

Rules:
- Provide exactly 4 answer options (A, B, C, D).
- Only one option must be correct.
- Do NOT include explanations, hints, or commentary.
- Do NOT include markdown formatting.
- Respond ONLY with a valid JSON object in this exact format:
{
  "questionText": "...",
  "options": ["option A", "option B", "option C", "option D"],
  "correctAnswer": 0
}
(correctAnswer is the 0-based index of the correct option.)`;

        const result = await model.generateContent(prompt);
        const raw = result.response.text().trim();

        // Strip markdown code fences if Gemini wraps in ```json
        const jsonStr = raw.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();
        const parsed = JSON.parse(jsonStr);

        if (
            typeof parsed.questionText !== "string" ||
            !Array.isArray(parsed.options) ||
            parsed.options.length !== 4 ||
            typeof parsed.correctAnswer !== "number"
        ) {
            throw new Error("Invalid response shape from Gemini");
        }

        return {
            questionText: parsed.questionText,
            options: parsed.options,
            correctAnswer: parsed.correctAnswer,
            level,
            source: "ai",
        };
    } catch (err) {
        console.warn("⚠️  Gemini API error (will fall back to DB):", err.message);
        return null;
    }
}

module.exports = { generateQuestion };