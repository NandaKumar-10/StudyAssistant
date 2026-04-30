require("dotenv").config();
const mongoose = require("mongoose");
const QuizQuestion = require("./models/QuizQuestion");

async function diagnose() {
    try {
        await mongoose.connect(process.env.MONGO_URI.trim());
        console.log("Connected to MongoDB for diagnosis.");

        const allQuestions = await QuizQuestion.find({});
        console.log(`Checking ${allQuestions.length} questions...`);

        const invalid = [];
        allQuestions.forEach(q => {
            const errors = [];
            if (!q.questionText || q.questionText.trim() === "") errors.push("Missing question text");
            if (!q.options || q.options.length !== 4) errors.push(`Invalid options count (${q.options ? q.options.length : 0})`);
            if (typeof q.correctAnswer !== "number" || q.correctAnswer < 0 || q.correctAnswer >= 4) errors.push(`Invalid correctAnswer index: ${q.correctAnswer}`);

            if (errors.length > 0) {
                invalid.push({ id: q._id, errors, data: q });
            }
        });

        if (invalid.length === 0) {
            console.log("✅ No invalid questions found in QuizQuestion collection.");
        } else {
            console.log(`❌ Found ${invalid.length} invalid questions:`);
            invalid.forEach(inv => {
                console.log(`- ID: ${inv.id} | Errors: ${inv.errors.join(", ")}`);
            });
        }

        process.exit(0);
    } catch (err) {
        console.error("Diagnosis failed:", err);
        process.exit(1);
    }
}

diagnose();