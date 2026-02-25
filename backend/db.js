const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI.trim());
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`MongoDB connection error: ${error.message}`);
        console.error("⚠️  Server will continue running but DB features won't work.");
        console.error("   → If using Atlas, whitelist your IP at: https://cloud.mongodb.com");
        // Don't exit — let the server stay up for Jitsi-only meetings
    }
};

module.exports = connectDB;
