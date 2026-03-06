import React, { useState, useEffect } from 'react';
import { Search, UserPlus, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const API = import.meta.env.VITE_API_URL;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const RoleBadge = ({ role }) => (
    <span className={cn(
        'inline-flex items-center text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide',
        role === 'mentor' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
    )}>
        {role === 'mentor' ? '👨🏫 Mentor' : '🎓 Student'}
    </span>
);

const getInitials = (name = '') =>
    name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

// ─── Card ─────────────────────────────────────────────────────────────────────
const UserCard = ({ user, isAdded, onAdd }) => {
    const [selected, setSelected] = useState(false);
    const [adding, setAdding] = useState(false);

    const handleCardClick = () => {
        if (!isAdded) setSelected(prev => !prev);
    };

    const handleAdd = async (e) => {
        e.stopPropagation();
        setAdding(true);
        await onAdd(user);
        setAdding(false);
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
                    {getInitials(user.name)}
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
            {user.bio && (
                <p className="text-sm text-gray-500 leading-relaxed">{user.bio}</p>
            )}

            {/* Subjects / Skills */}
            {user.subjects?.length > 0 && (
                <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
                        {user.role === 'mentor' ? 'Teaches' : 'Knows'}
                    </p>
                    <div className="flex flex-wrap gap-1">
                        {user.subjects.slice(0, 5).map((s, i) => (
                            <span key={i} className="text-xs px-2.5 py-0.5 bg-purple-50 text-purple-700 rounded-full font-medium">
                                {s}
                            </span>
                        ))}
                        {user.subjects.length > 5 && (
                            <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">
                                +{user.subjects.length - 5}
                            </span>
                        )}
                    </div>
                </div>
            )}

            {/* Wants to Learn (students only) */}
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

            {/* Add to Contacts */}
            {isAdded ? (
                <div className="flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-green-700 bg-green-100 rounded-lg">
                    <Check size={13} />
                    Added to Contacts
                </div>
            ) : selected ? (
                <button
                    onClick={handleAdd}
                    disabled={adding}
                    className="mt-1 w-full flex items-center justify-center gap-2 py-1.5 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors disabled:opacity-60"
                >
                    {adding ? <Loader2 size={13} className="animate-spin" /> : <UserPlus size={13} />}
                    {adding ? 'Adding…' : 'Add to Contacts'}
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
    const [addedIds, setAddedIds] = useState([]);

    const token = localStorage.getItem('token');
    const currentUser = JSON.parse(localStorage.getItem('user') || 'null');

    // Fetch all users and pre-load already-added contacts
    useEffect(() => {
        const fetchAll = async () => {
            try {
                const [usersRes, contactsRes] = await Promise.all([
                    fetch(`${API}/api/user/all`, { headers: { Authorization: `Bearer ${token}` } }),
                    fetch(`${API}/api/contact/list`, { headers: { Authorization: `Bearer ${token}` } }),
                ]);

                const usersData = usersRes.ok ? await usersRes.json() : [];
                const contactsData = contactsRes.ok ? await contactsRes.json() : [];

                // Pre-mark already-added IDs
                setAddedIds(contactsData.map(c => c.id));

                // Map and filter out the logged-in user
                const currentId = currentUser?.id || currentUser?._id;
                const mapped = usersData
                    .filter(u => u.role !== 'admin' && u.id !== currentId && u.id?.toString() !== currentId?.toString())
                    .map(u => ({
                        id: u.id,
                        name: u.name,
                        username: u.username,
                        role: u.role,
                        subjects: u.topicsToTeach?.length ? u.topicsToTeach : (u.skills || []),
                        prefersToLearn: (u.role !== 'mentor' && u.topicsToLearn?.length)
                            ? u.topicsToLearn.join(', ')
                            : null,
                        bio: u.bio || null,
                    }));
                setUsers(mapped);
            } catch (err) {
                console.error('Connect fetch error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, [token]);

    const handleAdd = async (user) => {
        try {
            const res = await fetch(`${API}/api/contact/add`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ contactUserId: user.id }),
            });
            if (res.ok) {
                setAddedIds(prev => [...prev, user.id]);
                // Notify Chats page that contacts changed
                window.dispatchEvent(new Event('contactsUpdated'));
            }
        } catch (err) {
            console.error('Failed to add contact:', err);
        }
    };

    const filtered = users.filter(u => {
        const matchRole =
            filter === 'all' ||
            (filter === 'students' && u.role === 'student') ||
            (filter === 'mentors' && u.role === 'mentor');
        const q = search.toLowerCase();
        const matchSearch =
            !q ||
            u.name.toLowerCase().includes(q) ||
            u.username.toLowerCase().includes(q) ||
            u.subjects?.some(s => s.toLowerCase().includes(q)) ||
            u.prefersToLearn?.toLowerCase().includes(q);
        return matchRole && matchSearch;
    });

    const filterBtns = [
        { key: 'all', label: `All (${users.length})` },
        { key: 'students', label: `Students (${users.filter(u => u.role === 'student').length})` },
        { key: 'mentors', label: `Mentors (${users.filter(u => u.role === 'mentor').length})` },
    ];

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-32 text-gray-400 gap-3">
                <Loader2 size={36} className="animate-spin text-purple-400" />
                <p className="text-sm">Loading community…</p>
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
