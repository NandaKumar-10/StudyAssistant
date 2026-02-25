import React, { useState, useEffect } from 'react';
import { Search, UserPlus, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const API = import.meta.env.VITE_API_URL;
const STORAGE_KEY = 'sa_chat_contacts';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const RoleBadge = ({ role }) => (
    <span className={cn(
        'inline-flex items-center text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide',
        role === 'mentor' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
    )}>
        {role === 'mentor' ? '👨‍🏫 Mentor' : '🎓 Student'}
    </span>
);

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

    // Generate initials for avatar
    const initials = user.name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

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
                    {initials}
                </div>
                <div className="min-w-0">
                    <p className="text-base font-semibold text-gray-900 truncate">{user.name}</p>
                    <p className="text-xs text-gray-400">{user.username}</p>
                </div>
                <div className="ml-auto flex-shrink-0">
                    <RoleBadge role={user.role} />
                </div>
            </div>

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
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [addedIds, setAddedIds] = useState(getStoredContactIds);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API}/api/user/all`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (res.ok) {
                    const data = await res.json();
                    setUsers(data);
                }
            } catch (err) {
                console.error('Failed to fetch users:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

    const handleAdd = (user) => {
        const updated = [...addedIds, user.id];
        setAddedIds(updated);

        // Build a contact object compatible with Chats.jsx and persist it
        const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
        const existing = JSON.parse(localStorage.getItem(STORAGE_KEY + '_data') || '[]');
        const alreadyThere = existing.some(c => c.id === user.id);
        if (!alreadyThere) {
            const newContact = {
                id: user.id,
                name: user.name,
                username: user.username,
                role: user.role,
                avatar: initials,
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

    const filtered = users.filter(u => {
        const matchRole =
            filter === 'all' ||
            (filter === 'students' && u.role === 'student') ||
            (filter === 'mentors' && u.role === 'mentor');
        const matchSearch =
            u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.username.toLowerCase().includes(search.toLowerCase());
        return matchRole && matchSearch;
    });

    const filterBtns = [
        { key: 'all', label: `All (${users.length})` },
        { key: 'students', label: `Students (${users.filter(u => u.role === 'student').length})` },
        { key: 'mentors', label: `Mentors (${users.filter(u => u.role === 'mentor').length})` },
    ];

    if (loading) {
        return (
            <div className="w-full flex flex-col items-center justify-center py-20 text-gray-400">
                <Loader2 className="w-8 h-8 animate-spin text-purple-600 mb-4" />
                <p className="text-sm">Finding people to connect with...</p>
            </div>
        );
    }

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
                        placeholder="Search by name or username..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                    />
                </div>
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
