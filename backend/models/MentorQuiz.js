const mongoose = require("mongoose");

// Generates a random 6-char alphanumeric code
const generateCode = () =>
    Math.random().toString(36).substring(2, 8).toUpperCase();

const questionSchema = new mongoose.Schema({
    questionText: { type: String, required: true },
    options: { type: [String], required: true, validate: v => v.length === 4 },
    correctAnswer: { type: Number, required: true, min: 0, max: 3 },
    skill: {
        type: String,
        enum: ["conceptual", "problem_solving", "syntax", "debugging", "best_practices", "architecture"],
        default: "conceptual",
    },
}, { _id: false });

const mentorQuizSchema = new mongoose.Schema(
    {
        creatorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        title: { type: String, required: true, trim: true },
        type: { type: String, enum: ["basic", "advanced"], required: true },
        code: {
            type: String,
            unique: true,
            default: generateCode,
            uppercase: true,
        },
        questions: { type: [questionSchema], default: [] },
    },
    { timestamps: true }
);

// Ensure a fresh unique code on save conflict
mentorQuizSchema.pre("save", async function () {
    if (this.isNew) {
        let exists = true;
        while (exists) {
            const candidate = generateCode();
            exists = await mongoose.model("MentorQuiz").findOne({ code: candidate });
            if (!exists) this.code = candidate;
        }
    }
});

module.exports = mongoose.model("MentorQuiz", mentorQuizSchema);
