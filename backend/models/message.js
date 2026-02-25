const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
    meetingId: { type: String },  // plain string room ID (e.g. "abc-123")
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    senderName: { type: String, default: "User" },
    text: String,
    timeStamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Message", messageSchema);