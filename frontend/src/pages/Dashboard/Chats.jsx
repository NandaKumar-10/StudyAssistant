import React, { useState, useEffect, useRef } from 'react';
import {
    Search, Send, Ban, CheckCircle2, Lock, MessageCircle, Video, Calendar, Clock, X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { io } from 'socket.io-client';
import { DatePicker, TimePicker } from '@/components/shared/SchedulePickers';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const API = import.meta.env.VITE_API_URL;

const RoleBadge = ({ role, size = 'sm' }) => (
    <span className={cn(
        'inline-flex items-center font-semibold rounded-full tracking-wide uppercase',
        size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1',
        role === 'mentor'
            ? 'bg-purple-100 text-purple-700'
            : 'bg-gray-100 text-gray-600'
    )}>
        {role === 'mentor' ? '👨‍🏫 Mentor' : '🎓 Student'}
    </span>
);

const Avatar = ({ initials, role, size = 10 }) => (
    <div className={cn(
        `w-${size} h-${size} rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0`,
        role === 'mentor' ? 'bg-purple-200 text-purple-800' : 'bg-blue-100 text-blue-700'
    )}>
        {initials}
    </div>
);

// ─── Main Component ────────────────────────────────────────────────────────────
const Chats = () => {
    // Current User from localStorage
    const currentUser = JSON.parse(localStorage.getItem('user') || 'null');
    const token = localStorage.getItem('token');

    const [contacts, setContacts] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [messagesByContact, setMessagesByContact] = useState({});
    const [input, setInput] = useState('');
    const [search, setSearch] = useState('');

    // Schedule Modal State
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [schedDate, setSchedDate] = useState('');
    const [schedTime, setSchedTime] = useState('');
    const [schedTopic, setSchedTopic] = useState('');
    const [scheduling, setScheduling] = useState(false);

    const socketRef = useRef(null);
    const scrollRef = useRef(null);

    // ─── Socket Initialization ────────────────────────────────────────────────
    useEffect(() => {
        if (!token) return;

        // Use the personal namespace
        socketRef.current = io(`${import.meta.env.VITE_API_URL}/personal`, {
            auth: { token }
        });

        socketRef.current.on('connect', () => {
            console.log('Connected to personal chat');
        });

        socketRef.current.on('receive-private-message', (msg) => {
            const otherUser = msg.sender === currentUser?.id ? msg.receiver : msg.sender;

            setMessagesByContact(prev => ({
                ...prev,
                [otherUser]: [...(prev[otherUser] || []), msg]
            }));

            // Auto-scroll if it's the current chat
            if (otherUser === selectedId) {
                setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
            }
        });

        socketRef.current.on('chat-history', (history) => {
            if (history.length > 0) {
                // Determine which contact this history belongs to
                const firstMsg = history[0];
                const otherUser = firstMsg.sender === currentUser?.id ? firstMsg.receiver : firstMsg.sender;

                setMessagesByContact(prev => ({
                    ...prev,
                    [otherUser]: history
                }));
            }
        });

        socketRef.current.on('connect_error', (err) => {
            console.error('Socket connection error:', err.message);
        });

        return () => {
            socketRef.current?.disconnect();
        };
    }, [token, currentUser?.id, selectedId]);

    // ─── Contact Management — fetch from DB ────────────────────────────────────
    const fetchContacts = async () => {
        if (!token) return;
        try {
            const res = await fetch(`${API}/api/contact/list`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                // Preserve local block state across refreshes
                setContacts(prev => data.map(c => ({
                    ...c,
                    blocked: prev.find(p => p.id === c.id)?.blocked ?? false,
                })));
            }
        } catch (err) {
            console.error('Failed to fetch contacts:', err);
        }
    };

    useEffect(() => {
        fetchContacts();
        const onUpdate = () => fetchContacts();
        window.addEventListener('contactsUpdated', onUpdate);
        return () => window.removeEventListener('contactsUpdated', onUpdate);
    }, [token]);

    // ─── Join Chat and Fetch History ───
    useEffect(() => {
        if (selectedId && socketRef.current && currentUser?.id) {
            socketRef.current.emit('join-chat', {
                senderId: currentUser.id,
                receiverId: selectedId
            });
            socketRef.current.emit('fetch-chat-history', {
                senderId: currentUser.id,
                receiverId: selectedId
            });
        }
    }, [selectedId, currentUser?.id]);

    // ─── UI State Helpers ───
    const selectedContact = contacts.find(c => c.id === selectedId) || null;
    const currentMessages = selectedId ? (messagesByContact[selectedId] || []) : [];

    const filteredContacts = contacts.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.username.toLowerCase().includes(search.toLowerCase())
    );

    const handleSend = () => {
        if (!input.trim() || !selectedId || selectedContact?.blocked || !socketRef.current) return;

        const messageData = {
            senderId: currentUser.id,
            receiverId: selectedId,
            text: input.trim()
        };

        socketRef.current.emit('send-private-message', messageData);

        // Optimistic UI update could go here, but we wait for 'receive-private-message' 
        // which the server broadasts back to the room anyway.
        setInput('');
    };

    const toggleBlock = async () => {
        if (!selectedId) return;
        try {
            const res = await fetch(`${API}/api/contact/block/${selectedId}`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const { blocked } = await res.json();
                setContacts(prev =>
                    prev.map(c => c.id === selectedId ? { ...c, blocked } : c)
                );
            }
        } catch (err) {
            console.error('Failed to toggle block:', err);
        }
    };

    const handleSchedule = async (e) => {
        e.preventDefault();
        if (!schedDate || !schedTime || !selectedId) return;

        setScheduling(true);
        try {
            const res = await fetch(`${API}/api/meetings/schedule`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    participantId: selectedId,
                    date: schedDate,
                    time: schedTime,
                    topic: schedTopic || 'Study Session'
                })
            });
            if (res.ok) {
                setShowScheduleModal(false);
                setSchedDate('');
                setSchedTime('');
                setSchedTopic('');

                // Optionally send an automated chat message that you scheduled
                if (socketRef.current) {
                    socketRef.current.emit('send-private-message', {
                        senderId: currentUser.id,
                        receiverId: selectedId,
                        text: `🗓️ I scheduled a meeting: ${schedTopic || 'Study Session'} on ${schedDate} at ${schedTime}.`
                    });
                }
            }
        } catch (error) {
            console.error('Failed to schedule meeting:', error);
        } finally {
            setScheduling(false);
        }
    };

    // Scroll to bottom on message load
    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [currentMessages]);

    return (
        <div className="w-full h-[calc(100vh-theme(spacing.24))] flex flex-col relative">
            <div className="mb-4">
                <h1 className="text-3xl font-bold text-gray-800">Chats</h1>
                <p className="text-gray-500 mt-1 text-sm">Message your peers and mentors directly.</p>
            </div>

            <div className="flex flex-1 overflow-hidden rounded-xl border border-gray-200 shadow-sm bg-white">

                {/* ── Left: Contact List ── */}
                <div className="w-96 flex-shrink-0 border-r border-gray-100 flex flex-col">
                    <div className="p-3 border-b border-gray-100">
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search conversations..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                            />
                        </div>
                    </div>

                    <ul className="flex-1 overflow-y-auto divide-y divide-gray-50">
                        {filteredContacts.length === 0 ? (
                            <div className="p-8 text-center text-gray-400 text-sm">
                                No contacts yet. Go to <span className="text-purple-600 font-medium">Connect</span> to find people!
                            </div>
                        ) : filteredContacts.map(contact => (
                            <li
                                key={contact.id}
                                onClick={() => {
                                    setSelectedId(contact.id);
                                }}
                                className={cn(
                                    'flex items-center gap-3 px-4 py-3.5 cursor-pointer transition-colors',
                                    selectedId === contact.id ? 'bg-purple-50' : 'hover:bg-gray-50',
                                    contact.blocked && 'opacity-50'
                                )}
                            >
                                <div className="relative">
                                    <Avatar initials={contact.avatar} role={contact.role} size={10} />
                                    {contact.blocked && (
                                        <Lock size={11} className="absolute -bottom-0.5 -right-0.5 bg-white text-red-500 rounded-full" />
                                    )}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-1">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                            <span className="text-sm font-semibold text-gray-900 truncate">{contact.name}</span>
                                            <RoleBadge role={contact.role} />
                                        </div>
                                        <div className="flex items-center gap-1 flex-shrink-0">
                                            <span className="text-[11px] text-gray-400 whitespace-nowrap">{contact.time || 'New'}</span>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-400 truncate mt-1">{contact.lastMessage || 'Start a conversation'}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* ── Right: Chat Window ── */}
                <div className="flex-1 flex flex-col">
                    {!selectedContact ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-gray-400">
                            <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mb-4">
                                <MessageCircle size={32} className="text-purple-300" />
                            </div>
                            <p className="font-semibold text-gray-600 text-lg">No conversation open</p>
                            <p className="text-sm mt-1">Select a contact from the left to start chatting.</p>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-white">
                                <div className="flex items-center gap-3">
                                    <Avatar initials={selectedContact.avatar} role={selectedContact.role} size={10} />
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-gray-900">{selectedContact.name}</span>
                                            <RoleBadge role={selectedContact.role} size="md" />
                                        </div>
                                        <p className="text-xs text-gray-400">{selectedContact.username}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setShowScheduleModal(true)}
                                        disabled={selectedContact.blocked}
                                        className={cn(
                                            'flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors',
                                            !selectedContact.blocked
                                                ? 'border-purple-200 text-purple-700 hover:bg-purple-50'
                                                : 'border-gray-200 text-gray-400 cursor-not-allowed'
                                        )}
                                    >
                                        <Calendar size={14} /> Schedule
                                    </button>

                                    <button
                                        onClick={toggleBlock}
                                        className={cn(
                                            'flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors',
                                            selectedContact.blocked
                                                ? 'border-green-300 text-green-700 hover:bg-green-50'
                                                : 'border-red-200 text-red-600 hover:bg-red-50'
                                        )}
                                    >
                                        {selectedContact.blocked
                                            ? <><CheckCircle2 size={14} /> Unblock</>
                                            : <><Ban size={14} /> Block</>
                                        }
                                    </button>
                                </div>
                            </div>

                            {selectedContact.blocked && (
                                <div className="flex items-center gap-2 bg-red-50 border-b border-red-100 px-5 py-2 text-sm text-red-600">
                                    <Lock size={14} />
                                    You have blocked <strong>{selectedContact.name}</strong>. Unblock to send messages.
                                </div>
                            )}

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-gray-50">
                                {currentMessages.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm">
                                        <p>No messages yet. Say hello! 👋</p>
                                    </div>
                                ) : (
                                    currentMessages.map((msg, idx) => (
                                        <div
                                            key={msg._id || idx}
                                            className={cn('flex gap-2 items-end', msg.sender === currentUser?.id ? 'justify-end' : 'justify-start')}
                                        >
                                            {msg.sender !== currentUser?.id && (
                                                <Avatar initials={selectedContact.avatar} role={selectedContact.role} size={7} />
                                            )}
                                            <div className={cn(
                                                'max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm shadow-sm',
                                                msg.sender === currentUser?.id
                                                    ? 'bg-purple-600 text-white rounded-br-sm'
                                                    : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm'
                                            )}>
                                                <p>{msg.text}</p>
                                                <p className={cn('text-[10px] mt-1', msg.sender === currentUser?.id ? 'text-purple-200 text-right' : 'text-gray-400')}>
                                                    {new Date(msg.timeStamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                                <div ref={scrollRef} />
                            </div>

                            {/* Input */}
                            <div className="px-4 py-3 border-t border-gray-100 bg-white">
                                <form
                                    onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                                    className="flex items-center gap-3"
                                >
                                    <input
                                        type="text"
                                        placeholder={selectedContact.blocked ? 'Unblock to send messages...' : 'Type a message...'}
                                        disabled={selectedContact.blocked}
                                        value={input}
                                        onChange={e => setInput(e.target.value)}
                                        className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-50 disabled:cursor-not-allowed"
                                    />
                                    <button
                                        type="submit"
                                        disabled={selectedContact.blocked || !input.trim()}
                                        className="p-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        <Send size={18} />
                                    </button>
                                </form>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Schedule Meeting Modal */}
            {showScheduleModal && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm rounded-xl">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">

                        {/* Modal gradient header */}
                        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                                    <Calendar size={18} className="text-white" />
                                </div>
                                <div>
                                    <h2 className="text-white font-bold text-base leading-tight">Schedule a Meeting</h2>
                                    <p className="text-purple-200 text-xs">with {selectedContact?.name}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowScheduleModal(false)}
                                className="text-white/60 hover:text-white transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSchedule} className="p-6">
                            <div className="space-y-5">

                                {/* Topic */}
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Session Topic</label>
                                    <input
                                        type="text"
                                        required
                                        value={schedTopic}
                                        onChange={(e) => setSchedTopic(e.target.value)}
                                        placeholder="E.g. Math Review, Project Help…"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-400 focus:border-transparent outline-none placeholder-gray-300 transition-all"
                                    />
                                </div>

                                {/* Date & Time side by side */}
                                <div className="grid grid-cols-2 gap-4">

                                    {/* Date */}
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Date</label>
                                        <DatePicker
                                            value={schedDate}
                                            onChange={setSchedDate}
                                            minDate={new Date().toISOString().split('T')[0]}
                                        />
                                    </div>

                                    {/* Time */}
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Time</label>
                                        <TimePicker
                                            value={schedTime}
                                            onChange={setSchedTime}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="mt-7 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowScheduleModal(false)}
                                    className="px-5 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={scheduling}
                                    className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-sm font-bold rounded-xl shadow-md shadow-purple-200 flex items-center gap-2 transition-all disabled:opacity-50"
                                >
                                    <Calendar size={14} />
                                    {scheduling ? 'Scheduling…' : 'Confirm Schedule'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Chats;
