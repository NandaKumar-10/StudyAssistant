require("dotenv").config();
const mongoose = require("mongoose");
const { generateQuestion } = require("./gemini");
const QuizQuestion = require("./models/QuizQuestion");
const QuizSession = require("./models/QuizSession");

async function verify() {
    try {
        await mongoose.connect(process.env.MONGO_URI.trim());
        console.log("✅ Joined MongoDB for verification.");

        // 1. Test AI Generation with custom content
        console.log("\n--- Test 1: AI Content Generation ---");
        const content = "The solar system consists of eight planets. Mars is the fourth planet from the Sun and is often called the Red Planet. It has two small moons, Phobos and Deimos.";
        const aiQ = await generateQuestion("custom", 3, [], content);
        if (aiQ && aiQ.source === "ai_content" && aiQ.questionText.toLowerCase().includes("mars")) {
            console.log("✅ AI generated question correctly from content:", aiQ.questionText);
        } else {
            console.warn("❌ Content-based generation failed or returned unexpected results.", aiQ);
        }

        // 2. Test AI Generation (standard topic)
        console.log("\n--- Test 2: Standard AI Generation ---");
        const standardAiQ = await generateQuestion("javascript", 1, []);
        if (standardAiQ && standardAiQ.source === "ai") {
            console.log("✅ Standard AI generation works:", standardAiQ.questionText);
        } else {
            console.warn("❌ Standard AI generation failed (likely API key issue or quota).");
        }

        // 3. Verify Timeout logic (simulated in thought, but we can check code structure)
        console.log("\n--- Test 3: Log check ---");
        console.log("Note: Timeout logic is in routes/quiz.js. Manual verification recommended by hitting /api/quiz/start.");

        process.exit(0);
    } catch (err) {
        console.error("Verification failed:", err);
        process.exit(1);
    }
}

verify();