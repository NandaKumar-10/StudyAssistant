import Message from "./models/message.js";
import Meeting from "./models/Meeting.js";
import User from "./models/User.js";
import jwt from "jsonwebtoken";
//so , io refers all the connections that are present , and socket refers , individuals user's connection
export const initializeSocket = (io) => {
    io.use((socket, next) => { //allow the socket to enter after authentication
        const token = socket.handshake.auth.token;
        if (!token) {
            return next(new Error("Unauthorized"));
        }
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.user = decoded;
            next();
        }
        catch (err) {
            return next(new Error("Unauthorized"));
        }
    });
    io.on("connection", (socket) => {
        socket.on("join-meeting", async (meetingId) => {
            socket.join(meetingId);
            const roomSize = io.sockets.adapter.rooms.get(meetingId)?.size ?? 1;
            io.to(meetingId).emit("room-users", roomSize);
        });

        socket.on("disconnecting", () => {
            for (const room of socket.rooms) {
                if (room !== socket.id) {
                    const remaining = (io.sockets.adapter.rooms.get(room)?.size ?? 1) - 1;
                    io.to(room).emit("room-users", remaining);
                }
            }
        });
        socket.on("send-message", async ({ meetingId, text }) => {
            const message = await Message.create({
                meetingId,
                sender: socket.user.id,
                text
            });
            io.to(meetingId).emit("receive-message", {
                text: message.text,
                senderId: socket.user.id,
                socketId: socket.id,
                timestamp: message.timeStamp
            });

        });
        socket.on("kick-user", async ({ meetingId, userId }) => {
            try {
                const meeting = await Meeting.findOne({ meetingId });
                if (!meeting) return;

                if (meeting.owner.toString() !== socket.user.id) {
                    return;
                }

                io.sockets.sockets.forEach((s) => {
                    if (s.user?.id === userId) {
                        s.emit("kicked-from-meeting", meetingId);
                        s.leave(meetingId);
                    }
                })
            }
            catch (err) {
                console.log(err);
            }
        });
    });


};
