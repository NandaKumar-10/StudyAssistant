const PersonalMessage = require("./models/PersonalMessage");
const jwt = require("jsonwebtoken");

const initializePersonalSocket = (io) => {
    const personalNamespace = io.of("/personal");

    personalNamespace.use((socket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) {
            return next(new Error("Authentication error: No token provided"));
        }
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.user = decoded; // { id, role, name, email }
            next();
        } catch (err) {
            return next(new Error("Authentication error: Invalid token"));
        }
    });

    personalNamespace.on("connection", (socket) => {
        console.log(`User ${socket.user.name} connected to personal chat`);

        socket.on('join-chat', ({ senderId, receiverId }) => {
            const roomId = [senderId, receiverId].sort().join("_");
            socket.join(roomId);
            console.log(`User ${socket.user.name} joined room: ${roomId}`);
        });

        socket.on('send-private-message', async (data) => {
            const { senderId, receiverId, text } = data;
            const roomId = [senderId, receiverId].sort().join("_");
            try {
                const newMessage = await PersonalMessage.create({
                    sender: senderId,
                    receiver: receiverId,
                    text: text.trim(),
                    timeStamp: new Date()
                });
                // Emit to everyone in the room (including sender)
                personalNamespace.to(roomId).emit('receive-private-message', newMessage);
            } catch (err) {
                console.error("Error saving private message:", err);
            }
        });

        socket.on('fetch-chat-history', async ({ senderId, receiverId }) => {
            const roomId = [senderId, receiverId].sort().join("_");
            try {
                const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
                const history = await PersonalMessage.find({
                    $or: [
                        { sender: senderId, receiver: receiverId },
                        { sender: receiverId, receiver: senderId }
                    ],
                    timeStamp: { $gte: thirtyDaysAgo }
                })
                    .sort({ timeStamp: 1 })
                    .limit(200);

                socket.emit('chat-history', history);
            } catch (err) {
                console.error("Error fetching chat history:", err);
            }
        });

        socket.on("disconnect", () => {
            console.log(`User ${socket.user?.name || 'unknown'} disconnected from personal chat`);
        });
    });
};

module.exports = initializePersonalSocket;
