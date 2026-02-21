import React, { useState, useEffect } from 'react';
import {
    Search, Send, Ban, CheckCircle2, Lock, MessageCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Mock student contacts for mentor ────────────────────────────────────────
const mockStudents = [
    {
        id: 1,
        name: 'Raj Mehta',
        username: '@rajmehta',
        role: 'student',
        lastMessage: 'Can we schedule a session for next week?',
        time: '11:05 AM',
        unread: 3,
        blocked: false,
        avatar: 'RM',
    },
    {
        id: 2,
        name: 'Priya Sharma',
        username: '@priyasharma',
        role: 'student',
        lastMessage: 'Thank you for the feedback on my project!',
        time: '9:30 AM',
        unread: 0,
        blocked: false,
        avatar: 'PS',
    },
    {
        id: 3,
        name: 'Kevin Das',
        username: '@kevindas',
        role: 'student',
        lastMessage: 'I reviewed the assignment you shared.',
        time: 'Yesterday',
        unread: 0,
        blocked: false,
        avatar: 'KD',
    },
    {
        id: 4,
        name: 'Ananya Nair',
        username: '@ananyanair',
        role: 'student',
        lastMessage: 'Is the assignment deadline still Friday?',
        time: 'Mon',
        unread: 0,
        blocked: false,
        avatar: 'AN',
    },
];

// ─── Initial mock messages ────────────────────────────────────────────────────
const initialMessages = {
    1: [
        { id: 1, from: 'them', text: 'Hello! I had a question about the last lecture.', time: '10:50 AM' },
        { id: 2, from: 'me', text: 'Sure Raj, go ahead!', time: '10:55 AM' },
        { id: 3, from: 'them', text: 'Can we schedule a session for next week?', time: '11:05 AM' },
    ],
    2: [
        { id: 1, from: 'them', text: 'I submitted my ML project. Please check it!', time: '9:00 AM' },
        { id: 2, from: 'me', text: 'Checked it — very well done! I left some notes.', time: '9:20 AM' },
        { id: 3, from: 'them', text: 'Thank you for the feedback on my project!', time: '9:30 AM' },
    ],
    3: [
        { id: 1, from: 'them', text: 'I reviewed the assignment you shared.', time: 'Yesterday' },
    ],
    4: [
        { id: 1, from: 'them', text: 'Is the assignment deadline still Friday?', time: 'Mon' },
    ],
};

// ─── Avatar ───────────────────────────────────────────────────────────────────
const Avatar = ({ initials, size = 10 }) => (
    <div className={cn(
        `w-${size} h-${size} rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0`,
        'bg-blue-100 text-blue-700'
    )}>
        {initials}
    </div>
);

// ─── Merge in any contacts added from the mentor-side Connect ─────────────────
const STORAGE_KEY = 'sa_chat_contacts';

const mergeStudents = () => {
    try {
        const added = JSON.parse(localStorage.getItem(STORAGE_KEY + '_data') || '[]');
        const existingIds = new Set(mockStudents.map(c => c.id));
        const newOnes = added.filter(c => !existingIds.has(c.id));
        return [...mockStudents, ...newOnes];
    } catch {
        return mockStudents;
    }
};

// ─── Main Component ───────────────────────────────────────────────────────────
const MentorChats = () => {
    const [contacts, setContacts] = useState(mergeStudents);
    const [selectedId, setSelectedId] = useState(null);
    const [messages, setMessages] = useState(initialMessages);
    const [input, setInput] = useState('');
    const [search, setSearch] = useState('');

    // Sync if students are added from elsewhere
    useEffect(() => {
        const sync = () => setContacts(mergeStudents());
        window.addEventListener('storage', sync);
        window.addEventListener('focus', sync);
        window.addEventListener('contactsUpdated', sync);
        return () => {
            window.removeEventListener('storage', sync);
            window.removeEventListener('focus', sync);
            window.removeEventListener('contactsUpdated', sync);
        };
    }, []);

    const selectedContact = contacts.find(c => c.id === selectedId) || null;
    const currentMessages = selectedId ? (messages[selectedId] || []) : [];

    const filteredContacts = contacts.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.username.toLowerCase().includes(search.toLowerCase())
    );

    const handleSend = () => {
        if (!input.trim() || !selectedId || selectedContact?.blocked) return;
        const newMsg = {
            id: Date.now(),
            from: 'me',
            text: input.trim(),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages(prev => ({
            ...prev,
            [selectedId]: [...(prev[selectedId] || []), newMsg],
        }));
        setContacts(prev => prev.map(c =>
            c.id === selectedId ? { ...c, lastMessage: input.trim(), time: 'Just now', unread: 0 } : c
        ));
        setInput('');
    };

    const toggleBlock = () => {
        setContacts(prev => prev.map(c =>
            c.id === selectedId ? { ...c, blocked: !c.blocked } : c
        ));
    };

    return (
        <div className="w-full h-[calc(100vh-theme(spacing.24))] flex flex-col">
            <div className="mb-4">
                <h1 className="text-3xl font-bold text-gray-800">Student Chats</h1>
                <p className="text-gray-500 mt-1 text-sm">Message your students and track their progress directly.</p>
            </div>

            <div className="flex flex-1 overflow-hidden rounded-xl border border-gray-200 shadow-sm bg-white">

                {/* ── Left: Contact List ── */}
                <div className="w-96 flex-shrink-0 border-r border-gray-100 flex flex-col">
                    {/* Search */}
                    <div className="p-3 border-b border-gray-100">
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search students..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                            />
                        </div>
                    </div>

                    {/* Contact list */}
                    <ul className="flex-1 overflow-y-auto divide-y divide-gray-50">
                        {filteredContacts.length === 0 ? (
                            <li className="flex flex-col items-center justify-center py-12 text-gray-400 text-sm">
                                <p>No students found</p>
                            </li>
                        ) : filteredContacts.map(contact => (
                            <li
                                key={contact.id}
                                onClick={() => {
                                    setSelectedId(contact.id);
                                    setContacts(prev => prev.map(c =>
                                        c.id === contact.id ? { ...c, unread: 0 } : c
                                    ));
                                }}
                                className={cn(
                                    'flex items-center gap-3 px-4 py-3.5 cursor-pointer transition-colors',
                                    selectedId === contact.id ? 'bg-purple-50' : 'hover:bg-gray-50',
                                    contact.blocked && 'opacity-50'
                                )}
                            >
                                {/* Avatar + lock overlay */}
                                <div className="relative">
                                    <Avatar initials={contact.avatar} size={10} />
                                    {contact.blocked && (
                                        <Lock size={11} className="absolute -bottom-0.5 -right-0.5 bg-white text-red-500 rounded-full" />
                                    )}
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-1">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                            <span className="text-sm font-semibold text-gray-900 truncate">{contact.name}</span>
                                            <span className="inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide bg-blue-100 text-blue-700">
                                                🎓 Student
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1 flex-shrink-0">
                                            {contact.unread > 0 && (
                                                <span className="bg-purple-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                                                    {contact.unread}
                                                </span>
                                            )}
                                            <span className="text-[11px] text-gray-400 whitespace-nowrap">{contact.time}</span>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-400 truncate mt-1">{contact.lastMessage}</p>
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
                            <p className="text-sm mt-1">Select a student from the left to start chatting.</p>
                        </div>
                    ) : (
                        <>
                            {/* Chat header */}
                            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-white">
                                <div className="flex items-center gap-3">
                                    <Avatar initials={selectedContact.avatar} size={10} />
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-gray-900">{selectedContact.name}</span>
                                            <span className="inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wide bg-blue-100 text-blue-700">
                                                🎓 Student
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-400">{selectedContact.username}</p>
                                    </div>
                                </div>

                                {/* Block / Unblock */}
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

                            {/* Blocked banner */}
                            {selectedContact.blocked && (
                                <div className="flex items-center gap-2 bg-red-50 border-b border-red-100 px-5 py-2 text-sm text-red-600">
                                    <Lock size={14} />
                                    You have blocked <strong>{selectedContact.name}</strong>. Unblock to send messages.
                                </div>
                            )}

                            {/* Messages area */}
                            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-gray-50">
                                {currentMessages.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm">
                                        <p>No messages yet. Start the conversation! 👋</p>
                                    </div>
                                ) : (
                                    currentMessages.map(msg => (
                                        <div
                                            key={msg.id}
                                            className={cn(
                                                'flex gap-2 items-end',
                                                msg.from === 'me' ? 'justify-end' : 'justify-start'
                                            )}
                                        >
                                            {msg.from === 'them' && (
                                                <Avatar initials={selectedContact.avatar} size={7} />
                                            )}
                                            <div className={cn(
                                                'max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm shadow-sm',
                                                msg.from === 'me'
                                                    ? 'bg-purple-600 text-white rounded-br-sm'
                                                    : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm'
                                            )}>
                                                <p>{msg.text}</p>
                                                <p className={cn(
                                                    'text-[10px] mt-1',
                                                    msg.from === 'me' ? 'text-purple-200 text-right' : 'text-gray-400'
                                                )}>
                                                    {msg.time}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* Input bar */}
                            <div className="px-4 py-3 border-t border-gray-100 bg-white">
                                <div className="flex items-center gap-3">
                                    <input
                                        type="text"
                                        placeholder={
                                            selectedContact.blocked
                                                ? 'Unblock to send messages...'
                                                : `Message ${selectedContact.name}...`
                                        }
                                        disabled={selectedContact.blocked}
                                        value={input}
                                        onChange={e => setInput(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleSend()}
                                        className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-50 disabled:cursor-not-allowed"
                                    />
                                    <button
                                        onClick={handleSend}
                                        disabled={selectedContact.blocked || !input.trim()}
                                        className="p-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        <Send size={18} />
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MentorChats;
