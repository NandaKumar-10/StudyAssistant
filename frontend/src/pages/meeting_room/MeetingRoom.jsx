import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { JitsiMeeting } from '@jitsi/react-sdk';
import { io } from 'socket.io-client';
import { jwtDecode } from 'jwt-decode';
import './Meeting.css';

const MeetingRoom = () => {
    const navigate = useNavigate();
    const { meetingId } = useParams();

    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [connected, setConnected] = useState(false);
    const [roomUsers, setRoomUsers] = useState(0);
    const [displayName, setDisplayName] = useState("User");

    const socketRef = useRef(null);
    const messagesEndRef = useRef(null);
    const myUserId = useRef(null);

    useEffect(() => {
        if (!meetingId) return;

        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        try {
            const payload = jwtDecode(token);
            myUserId.current = payload.id || payload._id || payload.sub;
            if (payload.name) setDisplayName(payload.name);
        } catch (e) {
            console.warn("Could not decode token:", e);
        }

        socketRef.current = io("http://localhost:5000", {
            auth: { token }
        });

        socketRef.current.on("connect", () => {
            setConnected(true);
            socketRef.current.emit("join-meeting", meetingId);
        });

        socketRef.current.on("disconnect", () => setConnected(false));
        socketRef.current.on("receive-message", (msg) => {
            setMessages(prev => [...prev, msg]);
        });

        socketRef.current.on("room-users", (count) => setRoomUsers(count));

        socketRef.current.on("kicked-from-meeting", (kickedMeetingId) => {
            if (kickedMeetingId === meetingId) {
                alert("You have been removed from this meeting.");
                navigate(-1);
            }
        });

        return () => {
            socketRef.current?.disconnect();
        };
    }, [meetingId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = () => {
        if (!input.trim() || !socketRef.current) return;
        socketRef.current.emit("send-message", { meetingId, text: input });
        setInput("");
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <div className="meeting-room-container">
            <button className="back-button" onClick={() => navigate(-1)}>
                &larr; Back
            </button>

            {/* ── Left: Jitsi Video ── */}
            <div className="left-video">
                <JitsiMeeting
                    domain="meet.jit.si"
                    roomName={meetingId}
                    configOverwrite={{
                        startWithAudioMuted: true,
                        disableModeration: false,
                    }}
                    interfaceConfigOverwrite={{
                        DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
                    }}
                    userInfo={{
                        displayName: displayName
                    }}
                    getIFrameRef={(iframeRef) => {
                        iframeRef.style.height = '100%';
                        iframeRef.style.width = '100%';
                    }}
                />
            </div>

            {/* ── Right: Live Chat ── */}
            <div className="right-chat">

                <div className="chat-header">
                    <h2>💬 Live Chat</h2>
                    <div className="chat-header-meta">
                        <span className="room-tag">#{meetingId}</span>
                        <span className={`status-pill ${connected ? "online" : "offline"}`}>
                            <span className={`status-dot ${connected ? "online" : "offline"}`} />
                            {connected ? `${roomUsers} online` : "Connecting…"}
                        </span>
                    </div>
                </div>

                <div className="top-chat">
                    {messages.length === 0 && (
                        <div className="empty-chat">
                            <span>🗨️</span>
                            <p>No messages yet. Say hello!</p>
                        </div>
                    )}

                    {messages.map((msg, index) => {
                        const isMine = msg.senderId === myUserId.current;
                        return (
                            <div
                                key={index}
                                className={`message-row ${isMine ? "right" : "left"}`}
                            >
                                <p className="text">{msg.text}</p>
                                <span className="time">
                                    {msg.timestamp
                                        ? new Date(msg.timestamp).toLocaleTimeString([], {
                                            hour: "2-digit",
                                            minute: "2-digit"
                                        })
                                        : ""}
                                </span>
                            </div>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>

                <div className="input-area">
                    <input
                        type="text"
                        id="chat-input"
                        value={input}
                        placeholder={connected ? "Type a message…" : "Connecting…"}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={!connected}
                    />
                    <button
                        onClick={sendMessage}
                        disabled={!connected || !input.trim()}
                    >
                        Send
                    </button>
                </div>

                <div className="bottom-summary">
                    <h2>Summary</h2>
                    <p>
                        This meeting supports real-time chat and live video interaction.
                        Room: <strong>{meetingId}</strong>
                    </p>
                </div>

            </div>
        </div>
    );
};

export default MeetingRoom;