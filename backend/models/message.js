import mongoose from "mongoose";
const messageSchema = new mongoose.Schema({
    meetingId: { type: String },  // plain string room ID (e.g. "abc-123"), not an ObjectId
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    text: String,
    timeStamp: { type: Date, default: Date.now },

});

export default mongoose.model("Message", messageSchema);