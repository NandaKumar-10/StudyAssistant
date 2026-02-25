const mongoose = require("mongoose");

const PersonalMessageSchema = new mongoose.Schema({
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    receiver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    text: {
        type: String,
        required: true
    },
    timeStamp: {
        type: Date,
        default: Date.now
    }

});
PersonalMessageSchema.index({ timeStamp: -1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

module.exports = mongoose.model("PersonalMessage", PersonalMessageSchema);