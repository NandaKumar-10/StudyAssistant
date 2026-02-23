<<<<<<< HEAD
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        phoneNumber: { type: String, required: true, trim: true },
        password: { type: String, required: true },
        role: { type: String, enum: ["student", "mentor"], required: true },
    },
    { timestamps: true }
);

// Hash password before saving
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare password helper
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
=======
// the model for the user here is designed in such a way that it supports only the meeting part so the DB design should not follow this one completely.

import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: { type: String, visible: false },


});

export default mongoose.model("User", userSchema);
>>>>>>> 123a5bc (Save my local important work)
