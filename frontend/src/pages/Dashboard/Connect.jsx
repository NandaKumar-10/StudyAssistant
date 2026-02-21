import React, { useState, useEffect } from 'react';
import { Search, UserPlus, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Mock Data ────────────────────────────────────────────────────────────────
const mockUsers = [
    {
        id: 1,
        name: 'Dr. Sarah Collins',
        username: '@sarahcollins',
        role: 'mentor',
        avatar: 'SC',
        subjects: ['React.js', 'Node.js', 'Machine Learning'],
        prefersToLearn: null,
        bio: 'Ph.D. in CS · Full Stack & AI Expert',
    },
    {
        id: 2,
        name: 'Raj Mehta',
        username: '@rajmehta',
        role: 'student',
        avatar: 'RM',
        subjects: ['HTML', 'CSS', 'JavaScript'],
        prefersToLearn: 'React.js, TypeScript',
        bio: '2nd Year · Web Dev Enthusiast',
    },
    {
        id: 3,
        name: 'Prof. Alan Wright',
        username: '@alanwright',
        role: 'mentor',
        avatar: 'AW',
        subjects: ['Data Structures', 'Algorithms', 'Cloud Computing'],
        prefersToLearn: null,
        bio: '10 yrs experience · DSA & Cloud Mentor',
    },
    {
        id: 4,
        name: 'Priya Sharma',
        username: '@priyasharma',
        role: 'student',
        avatar: 'PS',
        subjects: ['Python', 'Data Analysis'],
        prefersToLearn: 'Machine Learning, Deep Learning',
        bio: '3rd Year · Aspiring Data Scientist',
    },
    {
        id: 5,
        name: 'Kevin Das',
        username: '@kevindas',
        role: 'student',
        avatar: 'KD',
        subjects: ['Java', 'Spring Boot'],
        prefersToLearn: 'Microservices, Docker',
        bio: 'Final Year · Backend Dev',
    },
    {
        id: 6,
        name: 'Ananya Nair',
        username: '@ananyanair',
        role: 'student',
        avatar: 'AN',
        subjects: ['React.js', 'Figma', 'UI/UX'],
        prefersToLearn: 'Next.js, GraphQL',
        bio: 'Frontend Focused · Design-first Dev',
    },
    {
        id: 7,
        name: 'Prof. Lin Wei',
        username: '@linwei',
        role: 'mentor',
        avatar: 'LW',
        subjects: ['Cybersecurity', 'Ethical Hacking', 'Linux'],
        prefersToLearn: null,
        bio: 'Security Expert · 7 yrs Mentoring',
    },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const RoleBadge = ({ role }) => (
    <span className={cn(
        'inline-flex items-center text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide',
        role === 'mentor' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
    )}>
        {role === 'mentor' ? '👨‍🏫 Mentor' : '🎓 Student'}
    </span>
);

const STORAGE_KEY = 'sa_chat_contacts';

const getStoredContactIds = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
        return [];
    }
};

// ─── Card ─────────────────────────────────────────────────────────────────────
const UserCard = ({ user, isAdded, onAdd }) => {
    const [selected, setSelected] = useState(false);

    const handleCardClick = () => {
        if (!isAdded) setSelected(prev => !prev);
    };

    const handleAdd = (e) => {
        e.stopPropagation();
        onAdd(user);
        setSelected(false);
    };

    return (
        <div
            onClick={handleCardClick}
            className={cn(
                'bg-white border rounded-xl p-4 shadow-sm transition-all duration-200 flex flex-col gap-3 cursor-pointer select-none',
                isAdded
                    ? 'border-green-200 bg-green-50 cursor-default'
                    : selected
                        ? 'border-purple-300 shadow-md ring-2 ring-purple-100'
                        : 'border-gray-100 hover:border-purple-200 hover:shadow-md'
            )}
        >
            {/* Top: Avatar + Name */}
            <div className="flex items-center gap-3">
                <div className={cn(
                    'w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0',
                    user.role === 'mentor' ? 'bg-purple-200 text-purple-800' : 'bg-blue-100 text-blue-700'
                )}>
                    {user.avatar}
                </div>
                <div className="min-w-0">
                    <p className="text-base font-semibold text-gray-900 truncate">{user.name}</p>
                    <p className="text-xs text-gray-400">{user.username}</p>
                </div>
                <div className="ml-auto flex-shrink-0">
                    <RoleBadge role={user.role} />
                </div>
            </div>

            {/* Bio */}
            <p className="text-sm text-gray-500 leading-relaxed">{user.bio}</p>

            {/* Subjects */}
            <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
                    {user.role === 'mentor' ? 'Teaches' : 'Knows'}
                </p>
                <div className="flex flex-wrap gap-1">
                    {user.subjects.map((s, i) => (
                        <span key={i} className="text-xs px-2.5 py-0.5 bg-purple-50 text-purple-700 rounded-full font-medium">
                            {s}
                        </span>
                    ))}
                </div>
            </div>

            {/* Prefers to Learn (students only) */}
            {user.prefersToLearn && (
                <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Wants to Learn</p>
                    <div className="flex flex-wrap gap-1">
                        {user.prefersToLearn.split(', ').map((t, i) => (
                            <span key={i} className="text-xs px-2.5 py-0.5 bg-green-50 text-green-700 rounded-full font-medium">
                                {t}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Add to Contacts — shown on click, or "Added" if already added */}
            {isAdded ? (
                <div className="flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-green-700 bg-green-100 rounded-lg">
                    <Check size={13} />
                    Added to Contacts
                </div>
            ) : selected ? (
                <button
                    onClick={handleAdd}
                    className="mt-1 w-full flex items-center justify-center gap-2 py-1.5 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors animate-in fade-in slide-in-from-bottom-1 duration-200"
                >
                    <UserPlus size={13} />
                    Add to Contacts
                </button>
            ) : (
                <p className="text-[10px] text-gray-300 text-center mt-1">Click to add</p>
            )}
        </div>
    );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const Connect = () => {
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [addedIds, setAddedIds] = useState(getStoredContactIds);

    const handleAdd = (user) => {
        const updated = [...addedIds, user.id];
        setAddedIds(updated);

        // Build a contact object compatible with Chats.jsx and persist it
        const existing = JSON.parse(localStorage.getItem(STORAGE_KEY + '_data') || '[]');
        const alreadyThere = existing.some(c => c.id === user.id);
        if (!alreadyThere) {
            const newContact = {
                id: user.id,
                name: user.name,
                username: user.username,
                role: user.role,
                avatar: user.avatar,
                lastMessage: '',
                time: '',
                unread: 0,
                blocked: false,
            };
            localStorage.setItem(STORAGE_KEY + '_data', JSON.stringify([...existing, newContact]));
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

        // Notify Chats.jsx in the same tab immediately
        window.dispatchEvent(new Event('contactsUpdated'));
    };

    const filtered = mockUsers.filter(u => {
        const matchRole =
            filter === 'all' ||
            (filter === 'students' && u.role === 'student') ||
            (filter === 'mentors' && u.role === 'mentor');
        const matchSearch =
            u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.username.toLowerCase().includes(search.toLowerCase()) ||
            u.subjects.some(s => s.toLowerCase().includes(search.toLowerCase()));
        return matchRole && matchSearch;
    });

    const filterBtns = [
        { key: 'all', label: `All (${mockUsers.length})` },
        { key: 'students', label: `Students (${mockUsers.filter(u => u.role === 'student').length})` },
        { key: 'mentors', label: `Mentors (${mockUsers.filter(u => u.role === 'mentor').length})` },
    ];

    return (
        <div className="w-full space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-800">Connect</h1>
                <p className="text-gray-500 mt-1 text-sm">Discover students and mentors — click a card to add them to your contacts.</p>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
                    {filterBtns.map(btn => (
                        <button
                            key={btn.key}
                            onClick={() => setFilter(btn.key)}
                            className={cn(
                                'px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
                                filter === btn.key
                                    ? 'bg-white text-purple-700 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                            )}
                        >
                            {btn.label}
                        </button>
                    ))}
                </div>

                <div className="relative w-full sm:w-64">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by name or skill..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                    />
                </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-purple-200 inline-block"></span> Mentor
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-blue-100 inline-block"></span> Student
                </span>
            </div>

            {/* Grid */}
            {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <p className="text-lg font-semibold text-gray-600">No results found</p>
                    <p className="text-sm mt-1">Try a different filter or search term.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filtered.map(user => (
                        <UserCard
                            key={user.id}
                            user={user}
                            isAdded={addedIds.includes(user.id)}
                            onAdd={handleAdd}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Connect;
