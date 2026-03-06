require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./db");
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const meetingRoutes = require("./routes/meetings");
const contactRoutes = require("./routes/contact");
const quizRoutes = require("./routes/quiz");
const mentorQuizRoutes = require("./routes/mentorQuiz");
const adminRoutes = require("./routes/admin");
const chatbotRoutes = require("./routes/chatbot");
const { initializeSocket } = require("./socket");
const initializePersonalSocket = require("./personalsockets");

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/meetings", meetingRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/mentor-quiz", mentorQuizRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/chatbot", chatbotRoutes);

app.get("/", (req, res) => {
    res.send("Backend is running 🚀");
});

// Socket.io setup
const io = new Server(server, {
    cors: { origin: "*" }
});

initializeSocket(io);
initializePersonalSocket(io);

// Start server
const PORT = process.env.PORT || 5000;

server.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});