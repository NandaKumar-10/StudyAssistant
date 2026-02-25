const Message = require("./models/message.js");
const Meeting = require("./models/Meeting.js");
const jwt = require("jsonwebtoken");

// io = all connections, socket = individual user's connection
const initializeSocket = (io) => {

    // ── Auth middleware ─────────────────────────────────────────────────────────
    io.use((socket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) return next(new Error("Unauthorized"));
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.user = decoded;   // { id, role, name, email }
            next();
        } catch {
            return next(new Error("Unauthorized"));
        }
    });

    io.on("connection", (socket) => {

        // ── Join a meeting room ─────────────────────────────────────────────────
        socket.on("join-meeting", async (meetingId) => {
            socket.join(meetingId);

            // Broadcast updated user count to everyone in the room
            const roomSize = io.sockets.adapter.rooms.get(meetingId)?.size ?? 1;
            io.to(meetingId).emit("room-users", roomSize);

            // Send recent messages (last 50) to the newly joined user
            try {
                const history = await Message.find({ meetingId })
                    .sort({ timeStamp: 1 })
                    .limit(50)
                    .lean();
                socket.emit("message-history", history.map(m => ({
                    text: m.text,
                    senderId: m.sender?.toString(),
                    senderName: m.senderName || "User",
                    timestamp: m.timeStamp,
                })));
            } catch (err) {
                console.error("Error fetching message history:", err);
            }
        });

        // ── User count update on disconnect ────────────────────────────────────
        socket.on("disconnecting", () => {
            for (const room of socket.rooms) {
                if (room !== socket.id) {
                    const remaining = (io.sockets.adapter.rooms.get(room)?.size ?? 1) - 1;
                    io.to(room).emit("room-users", remaining);
                }
            }
        });

        // ── Send a chat message ─────────────────────────────────────────────────
        socket.on("send-message", async ({ meetingId, text }) => {
            try {
                const message = await Message.create({
                    meetingId,
                    sender: socket.user.id,
                    senderName: socket.user.name || "User",
                    text,
                });
                io.to(meetingId).emit("receive-message", {
                    text: message.text,
                    senderId: socket.user.id,
                    senderName: socket.user.name || "User",
                    socketId: socket.id,
                    timestamp: message.timeStamp,
                });
            } catch (err) {
                console.error("Error saving message:", err);
            }
        });

        // ── Kick a user (owner only) ────────────────────────────────────────────
        socket.on("kick-user", async ({ meetingId, userId }) => {
            try {
                const meeting = await Meeting.findOne({ meetingId });
                if (!meeting) return;
                if (meeting.owner.toString() !== socket.user.id) return;

                io.sockets.sockets.forEach((s) => {
                    if (s.user?.id === userId) {
                        s.emit("kicked-from-meeting", meetingId);
                        s.leave(meetingId);
                    }
                });
            } catch (err) {
                console.error("Kick error:", err);
            }
        });
    });
};

module.exports = { initializeSocket };
