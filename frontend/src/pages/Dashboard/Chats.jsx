import React, { useState, useEffect } from 'react';
import {
    Search, Send, Ban, CheckCircle2, Lock, ChevronRight, MessageCircle, Phone, Video, MoreVertical
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Mock Data ────────────────────────────────────────────────────────────────
const mockContacts = [
    {
        id: 1,
        name: 'Dr. Sarah Collins',
        username: '@sarahcollins',
        role: 'mentor',
        lastMessage: "Sure, let's schedule a session for Friday!",
        time: '10:42 AM',
        unread: 2,
        blocked: false,
        avatar: 'SC',
    },
    {
        id: 2,
        name: 'Raj Mehta',
        username: '@rajmehta',
        role: 'student',
        lastMessage: 'Did you finish the React assignment?',
        time: '9:15 AM',
        unread: 0,
        blocked: false,
        avatar: 'RM',
    },
    {
        id: 3,
        name: 'Prof. Alan Wright',
        username: '@alanwright',
        role: 'mentor',
        lastMessage: 'Check the resources I shared in the session.',
        time: 'Yesterday',
        unread: 0,
        blocked: false,
        avatar: 'AW',
    },
    {
        id: 4,
        name: 'Priya Sharma',
        username: '@priyasharma',
        role: 'student',
        lastMessage: 'Thanks for the notes!',
        time: 'Yesterday',
        unread: 0,
        blocked: false,
        avatar: 'PS',
    },
    {
        id: 5,
        name: 'Kevin Das',
        username: '@kevindas',
        role: 'student',
        lastMessage: 'Hey, are you free this weekend?',
        time: 'Mon',
        unread: 0,
        blocked: true,
        avatar: 'KD',
    },
];

// Initial messages per contact id
const initialMessages = {
    1: [
        { id: 1, from: 'them', text: 'Hi! I reviewed your assignment — well done overall.', time: '10:30 AM' },
        { id: 2, from: 'me', text: 'Thank you, Dr. Collins! I had a question about chapter 5.', time: '10:35 AM' },
        { id: 3, from: 'them', text: 'Sure, let\'s schedule a session for Friday!', time: '10:42 AM' },
    ],
    2: [
        { id: 1, from: 'them', text: 'Hey! Did you start the React assignment?', time: '9:00 AM' },
        { id: 2, from: 'me', text: 'Yeah, almost done with it!', time: '9:10 AM' },
        { id: 3, from: 'them', text: 'Did you finish the React assignment?', time: '9:15 AM' },
    ],
    3: [
        { id: 1, from: 'them', text: 'Check the resources I shared in the session.', time: 'Yesterday' },
    ],
    4: [
        { id: 1, from: 'me', text: 'Here are my notes from today!', time: 'Yesterday' },
        { id: 2, from: 'them', text: 'Thanks for the notes!', time: 'Yesterday' },
    ],
    5: [],
};

// ─── Role Badge ───────────────────────────────────────────────────────────────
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

// ─── Avatar ────────────────────────────────────────────────────────────────────
const Avatar = ({ initials, role, size = 10 }) => (
    <div className={cn(
        `w-${size} h-${size} rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0`,
        role === 'mentor' ? 'bg-purple-200 text-purple-800' : 'bg-blue-100 text-blue-700'
    )}>
        {initials}
    </div>
);

// ─── Merge contacts from Connect page (localStorage) ────────────────────────
const STORAGE_KEY = 'sa_chat_contacts';

const mergeContacts = () => {
    try {
        const added = JSON.parse(localStorage.getItem(STORAGE_KEY + '_data') || '[]');
        const existingIds = new Set(mockContacts.map(c => c.id));
        const newOnes = added.filter(c => !existingIds.has(c.id));
        return [...mockContacts, ...newOnes];
    } catch {
        return mockContacts;
    }
};

// ─── Main Component ────────────────────────────────────────────────────────────
const Chats = () => {
    const [contacts, setContacts] = useState(mergeContacts);
    const [selectedId, setSelectedId] = useState(null);
    const [messages, setMessages] = useState(initialMessages);
    const [input, setInput] = useState('');
    const [search, setSearch] = useState('');

    // Re-merge whenever localStorage is updated (e.g., after adding from Connect)
    useEffect(() => {
        const sync = () => setContacts(mergeContacts());
        window.addEventListener('storage', sync);
        window.addEventListener('focus', sync);
        window.addEventListener('contactsUpdated', sync); // same-tab sync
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
        // Update contact last message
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
                <h1 className="text-3xl font-bold text-gray-800">Chats</h1>
                <p className="text-gray-500 mt-1 text-sm">Message your peers and mentors directly.</p>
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
                                placeholder="Search conversations..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                            />
                        </div>
                    </div>

                    {/* Contacts */}
                    <ul className="flex-1 overflow-y-auto divide-y divide-gray-50">
                        {filteredContacts.map(contact => (
                            <li
                                key={contact.id}
                                onClick={() => {
                                    setSelectedId(contact.id);
                                    // clear unread
                                    setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, unread: 0 } : c));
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
                                    {/* Name + badge + time on same row */}
                                    <div className="flex items-center justify-between gap-1">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                            <span className="text-sm font-semibold text-gray-900 truncate">{contact.name}</span>
                                            <RoleBadge role={contact.role} />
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
                        // Empty state
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-gray-400">
                            <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mb-4">
                                <MessageCircle size={32} className="text-purple-300" />
                            </div>
                            <p className="font-semibold text-gray-600 text-lg">No conversation open</p>
                            <p className="text-sm mt-1">Select a contact from the left to start chatting.</p>
                        </div>
                    ) : (
                        <>
                            {/* Chat header */}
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

                                {/* Actions */}
                                <div className="flex items-center gap-2">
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

                            {/* Blocked banner */}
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
                                    currentMessages.map(msg => (
                                        <div
                                            key={msg.id}
                                            className={cn('flex gap-2 items-end', msg.from === 'me' ? 'justify-end' : 'justify-start')}
                                        >
                                            {msg.from === 'them' && (
                                                <Avatar initials={selectedContact.avatar} role={selectedContact.role} size={7} />
                                            )}
                                            <div className={cn(
                                                'max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm shadow-sm',
                                                msg.from === 'me'
                                                    ? 'bg-purple-600 text-white rounded-br-sm'
                                                    : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm'
                                            )}>
                                                <p>{msg.text}</p>
                                                <p className={cn('text-[10px] mt-1', msg.from === 'me' ? 'text-purple-200 text-right' : 'text-gray-400')}>{msg.time}</p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* Input */}
                            <div className="px-4 py-3 border-t border-gray-100 bg-white">
                                <div className="flex items-center gap-3">
                                    <input
                                        type="text"
                                        placeholder={selectedContact.blocked ? 'Unblock to send messages...' : 'Type a message...'}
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

export default Chats;
