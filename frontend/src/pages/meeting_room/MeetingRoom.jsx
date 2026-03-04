import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { JitsiMeeting } from '@jitsi/react-sdk';
import { io } from 'socket.io-client';
import { jwtDecode } from 'jwt-decode';
import './Meeting.css';

const API = `${import.meta.env.VITE_API_URL}/api`;

// ─── MeetingRoom (handles both Lobby + Room) ──────────────────────────────────
const MeetingRoom = () => {
    const navigate = useNavigate();
    const { meetingId } = useParams(); // undefined on /dashboard/meetings

    // ── ALL hooks unconditionally at top (Rules of Hooks) ──────────────────────
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [connected, setConnected] = useState(false);
    const [roomUsers, setRoomUsers] = useState(0);
    const [displayName, setDisplayName] = useState('User');
    const [copied, setCopied] = useState(false);
    // Lobby state
    const [joinId, setJoinId] = useState('');
    const [creating, setCreating] = useState(false);
    const [lobbyErr, setLobbyErr] = useState('');

    const socketRef = useRef(null);
    const messagesEndRef = useRef(null);
    const myUserId = useRef(null);

    // Detect base route for navigation (admin vs student)
    const basePath = window.location.pathname.startsWith('/mentor') ? '/mentor' : '/dashboard';

    // ── Socket: only when meetingId is present ─────────────────────────────────
    useEffect(() => {
        if (!meetingId) return; // lobby — skip socket

        const token = localStorage.getItem('token');
        if (!token) { navigate('/login'); return; }

        try {
            const payload = jwtDecode(token);
            myUserId.current = payload.id || payload._id || payload.sub;
            if (payload.name) setDisplayName(payload.name);
        } catch (e) {
            console.warn('Could not decode token:', e);
        }

        const socket = io(import.meta.env.VITE_API_URL, { auth: { token } });
        socketRef.current = socket;

        socket.on('connect', () => {
            setConnected(true);
            socket.emit('join-meeting', meetingId);
        });

        socket.on('disconnect', () => setConnected(false));

        socket.on('message-history', (history) => setMessages(history));

        socket.on('receive-message', (msg) =>
            setMessages(prev => [...prev, msg])
        );

        socket.on('room-users', (count) => setRoomUsers(count));

        socket.on('kicked-from-meeting', (kickedId) => {
            if (kickedId === meetingId) {
                alert('You have been removed from this meeting.');
                navigate(-1);
            }
        });

        return () => socket.disconnect();
    }, [meetingId]);

    // ── Auto-scroll chat ────────────────────────────────────────────────────────
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // ── Handlers ────────────────────────────────────────────────────────────────
    const sendMessage = useCallback(() => {
        if (!input.trim() || !socketRef.current) return;
        socketRef.current.emit('send-message', { meetingId, text: input });
        setInput('');
    }, [input, meetingId]);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    };

    const copyMeetingId = () => {
        navigator.clipboard.writeText(meetingId).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    // ── Lobby actions ───────────────────────────────────────────────────────────
    const createMeeting = async () => {
        setCreating(true);
        setLobbyErr('');
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/meetings/create`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ title: 'Study Session' }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);
            navigate(`${basePath}/meetings/${data.meeting.meetingId}`);
        } catch (err) {
            setLobbyErr(err.message || 'Could not create meeting.');
            setCreating(false);
        }
    };

    const joinMeeting = async () => {
        const id = joinId.trim();
        if (!id) return;
        setLobbyErr('');
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/meetings/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Meeting not found.');
            }
            navigate(`${basePath}/meetings/${id}`);
        } catch (err) {
            setLobbyErr(err.message || 'Invalid or expired Meeting ID.');
        }
    };

    // ══════════════════════════════════════════════════════════════════════════
    // RENDER BRANCH: Lobby (no meetingId) vs Room (with meetingId)
    // ══════════════════════════════════════════════════════════════════════════

    if (!meetingId) {
        return (
            <div className="lobby-container">
                <div className="lobby-hero">
                    <div className="lobby-emoji">🎥</div>
                    <h1>Meetings</h1>
                    <p>Start a new room or join one with a Meeting ID</p>
                </div>

                <div className="lobby-cards">
                    {/* ── Create ── */}
                    <div className="lobby-card">
                        <div
                            className="lobby-card-icon"
                            style={{ background: 'linear-gradient(135deg,#7F00FF,#E100FF)' }}
                        >
                            ＋
                        </div>
                        <h2>Create a Room</h2>
                        <p>
                            Generate a unique Meeting ID instantly. Share it
                            with anyone — they can join from any device.
                        </p>
                        <button
                            id="btn-create-meeting"
                            className="lobby-btn primary"
                            onClick={createMeeting}
                            disabled={creating}
                        >
                            {creating ? '⏳ Creating…' : '+ New Meeting'}
                        </button>
                    </div>

                    {/* ── Join ── */}
                    <div className="lobby-card">
                        <div
                            className="lobby-card-icon"
                            style={{ background: 'linear-gradient(135deg,#2563eb,#7c3aed)' }}
                        >
                            →
                        </div>
                        <h2>Join a Room</h2>
                        <p>
                            Have a Meeting ID? Paste it below and jump
                            straight into the session.
                        </p>
                        <div className="lobby-join-row">
                            <input
                                id="join-meeting-input"
                                className="lobby-input"
                                type="text"
                                placeholder="Paste Meeting ID…"
                                value={joinId}
                                onChange={e => setJoinId(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && joinMeeting()}
                            />
                            <button
                                id="btn-join-meeting"
                                className="lobby-btn primary"
                                onClick={joinMeeting}
                                disabled={!joinId.trim()}
                            >
                                Join
                            </button>
                        </div>
                    </div>
                </div>

                {lobbyErr && <div className="lobby-error">⚠️ {lobbyErr}</div>}
            </div>
        );
    }

    // ── Full meeting room ──────────────────────────────────────────────────────
    return (
        <div className="meeting-room-container">
            <button className="back-button" onClick={() => navigate(-1)}>
                ← Back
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
                    userInfo={{ displayName }}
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
                        <button
                            className="room-tag"
                            onClick={copyMeetingId}
                            title="Click to copy Meeting ID"
                        >
                            #{meetingId} {copied ? '✅' : '📋'}
                        </button>
                        <span className={`status-pill ${connected ? 'online' : 'offline'}`}>
                            <span className={`status-dot ${connected ? 'online' : 'offline'}`} />
                            {connected ? `${roomUsers} online` : 'Connecting…'}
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
                                className={`message-row ${isMine ? 'right' : 'left'}`}
                            >
                                {!isMine && (
                                    <span className="sender-name">
                                        {msg.senderName || 'User'}
                                    </span>
                                )}
                                <p className="text">{msg.text}</p>
                                <span className="time">
                                    {msg.timestamp
                                        ? new Date(msg.timestamp).toLocaleTimeString([], {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })
                                        : ''}
                                </span>
                            </div>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>

                <div className="input-area">
                    <input
                        id="chat-input"
                        type="text"
                        value={input}
                        placeholder={connected ? 'Type a message…' : 'Connecting…'}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={!connected}
                    />
                    <button
                        id="btn-send-message"
                        onClick={sendMessage}
                        disabled={!connected || !input.trim()}
                    >
                        Send
                    </button>
                </div>

                <div className="bottom-summary">
                    <h2>📋 Room Info</h2>
                    <p>
                        Room ID: <strong>{meetingId}</strong>
                        <br />
                        Share this ID with others to let them join.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default MeetingRoom;