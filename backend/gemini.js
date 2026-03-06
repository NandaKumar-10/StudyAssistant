/**
 * gemini.js
 * Calls the Gemini API to generate a batch of quiz questions in a single request.
 * Each question includes: questionText, options, correctAnswer, skill, explanation.
 *
 * Skills: conceptual, problem_solving, syntax, debugging, best_practices, architecture
 */

const { GoogleGenerativeAI } = require("@google/generative-ai");

const TOPIC_LABELS = {
    react: "React.js (hooks, component lifecycle, reconciliation, context, performance)",
    javascript: "JavaScript (ES6+, closures, async/await, prototypes, event loop, runtime)",
    css: "CSS & Web Design (flexbox, grid, specificity, animations, responsive design)",
    backend: "Backend & Node.js (REST APIs, Express, MongoDB, authentication, scalability)",
    dsa: "Data Structures & Algorithms (arrays, linked lists, trees, graphs, sorting, searching, dynamic programming, complexity analysis)",
    python: "Python (syntax, OOP, generators, decorators, standard library, concurrency, packaging, best practices)",
    os: "Operating Systems (processes, threads, scheduling, memory management, deadlocks, file systems, synchronisation)",
    networks: "Computer Networks (OSI model, TCP/IP, HTTP/HTTPS, DNS, routing, subnetting, security, web performance)",
};

const SKILLS = [
    "conceptual",
    "problem_solving",
    "syntax",
    "debugging",
    "best_practices",
    "architecture",
];

/**
 * Generate a batch of quiz questions using Gemini in a single API call.
 *
 * @param {string} topicId  - "react" | "javascript" | "css" | "backend" | "dsa" | "python" | "os" | "networks"
 * @param {number} count    - Number of questions to generate (default 12)
 * @returns {Promise<Array<{ questionText, options, correctAnswer, skill, explanation }> | null>}
 */
async function generateQuizBatch(topicId, count = 12) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY_HERE") {
        return null; // Fall back to DB seeds
    }

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const topicLabel = TOPIC_LABELS[topicId] || topicId;

        const prompt = `You are a quiz generator for a coding study platform.

Topic: ${topicLabel}
Number of questions: ${count}

For each question, assign it exactly ONE skill from this list:
${SKILLS.map((s, i) => `${i + 1}. ${s}`).join("\n")}

Skill definitions:
- conceptual: Tests understanding of ideas, theory, or "why something works"
- problem_solving: Applies knowledge to solve a scenario or choose the best approach
- syntax: Tests knowledge of exact syntax, API names, or method signatures
- debugging: Identifies bugs, errors, or unexpected behaviour in code
- best_practices: Tests knowledge of code quality, patterns, or recommended approaches
- architecture: Tests understanding of system design, folder structure, or scaling decisions

Rules:
- Vary the difficulty across the ${count} questions (mix of easy, medium, hard).
- Vary the skills — do NOT put all questions under the same skill.
- Provide exactly 4 answer options (A, B, C, D).
- Only one option must be correct.
- Include a short explanation (1-2 sentences) of WHY the correct answer is right.
- Do NOT include markdown formatting in any field.
- Respond ONLY with a valid JSON array in this exact format (no extra keys, no commentary):
[
  {
    "questionText": "...",
    "options": ["option A", "option B", "option C", "option D"],
    "correctAnswer": 0,
    "skill": "conceptual",
    "explanation": "..."
  }
]
(correctAnswer is the 0-based index of the correct option.)`;

        const result = await model.generateContent(prompt);
        const raw = result.response.text().trim();

        // Strip markdown code fences if Gemini wraps in ```json
        const jsonStr = raw
            .replace(/^```(?:json)?\n?/, "")
            .replace(/\n?```$/, "")
            .trim();

        const parsed = JSON.parse(jsonStr);

        if (!Array.isArray(parsed)) {
            throw new Error("Gemini did not return a JSON array");
        }

        // Validate each question
        const valid = parsed.filter((q) => {
            return (
                typeof q.questionText === "string" &&
                Array.isArray(q.options) &&
                q.options.length === 4 &&
                typeof q.correctAnswer === "number" &&
                typeof q.skill === "string" &&
                SKILLS.includes(q.skill) &&
                typeof q.explanation === "string"
            );
        });

        if (valid.length < 5) {
            throw new Error(
                `Gemini returned too few valid questions: ${valid.length}`
            );
        }

        return valid;
    } catch (err) {
        console.warn("⚠️  Gemini batch generation failed (will fall back to DB):", err.message);
        return null;
    }
}

module.exports = { generateQuizBatch };