

import mongoose from "mongoose";
const meetingSchema = new mongoose.Schema({
    meetingId: { type: String, unique: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]

});

export default mongoose.model("Meeting", meetingSchema);
