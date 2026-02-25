const mongoose = require("mongoose");

// Each doc = one directional contact relationship:
//   user with `userId` has added the user with `contactUserId` to their contacts
const contactSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        contactUserId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        blocked: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

// Ensure a user cannot add the same person twice
contactSchema.index({ userId: 1, contactUserId: 1 }, { unique: true });

module.exports = mongoose.model("Contact", contactSchema);
