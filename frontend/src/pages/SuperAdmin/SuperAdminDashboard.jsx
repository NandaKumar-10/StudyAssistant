import React, { useState, useEffect } from 'react';
import {
    Users, Brain, TrendingUp, Inbox, GraduationCap,
    UserCheck, Loader2, ChevronDown, ChevronUp, Shield, Video
} from 'lucide-react';
import { cn } from '@/lib/utils';

const API = import.meta.env.VITE_API_URL;

const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className={cn("bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4")}>
        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", color)}>
            <Icon size={22} className="text-white" />
        </div>
        <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">{label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">{value ?? '—'}</p>
        </div>
    </div>
);

const SuperAdminDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // 'all' | 'student' | 'mentor'
    const [sortField, setSortField] = useState('name');
    const [sortDir, setSortDir] = useState('asc');

    useEffect(() => {
        (async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API}/api/admin/analytics`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) setData(await res.json());
            } catch (e) { console.error(e); }
            finally { setLoading(false); }
        })();
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-64 text-gray-400 gap-2">
            <Loader2 size={20} className="animate-spin" /> Loading analytics…
        </div>
    );

    const { summary, users } = data || { summary: {}, users: [] };

    const filtered = users
        .filter(u => filter === 'all' || u.role === filter)
        .sort((a, b) => {
            let av = a[sortField], bv = b[sortField];
            if (typeof av === 'string') av = av.toLowerCase();
            if (typeof bv === 'string') bv = bv.toLowerCase();
            return sortDir === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
        });

    const toggleSort = (field) => {
        if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        else { setSortField(field); setSortDir('asc'); }
    };

    const SortIcon = ({ field }) => sortField === field
        ? (sortDir === 'asc' ? <ChevronUp size={13} /> : <ChevronDown size={13} />)
        : <ChevronDown size={13} className="text-gray-300" />;

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                    <Shield size={26} className="text-rose-500" /> Platform Analytics
                </h1>
                <p className="text-gray-500 mt-1">Overview of all users, quiz activity, meetings, and pending actions.</p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4">
                <StatCard icon={Users} label="Total Users" value={summary.totalUsers} color="bg-gray-700" />
                <StatCard icon={GraduationCap} label="Students" value={summary.totalStudents} color="bg-blue-500" />
                <StatCard icon={UserCheck} label="Mentors" value={summary.totalMentors} color="bg-indigo-500" />
                <StatCard icon={Brain} label="Quizzes Taken" value={summary.totalQuizzes} color="bg-purple-500" />
                <StatCard icon={TrendingUp} label="Platform Avg" value={`${summary.platformAvgPct}%`} color="bg-green-500" />
                <StatCard icon={Video} label="Total Meetings" value={summary.platformTotalMeetings} color="bg-teal-500" />
                <StatCard icon={Inbox} label="Pending Req." value={summary.pendingRequests} color="bg-rose-500" />
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <h2 className="font-bold text-gray-800">All Users</h2>
                    <div className="flex gap-2">
                        {['all', 'student', 'mentor'].map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={cn(
                                    "px-3 py-1 text-xs font-bold rounded-lg capitalize transition-colors",
                                    filter === f ? 'bg-rose-500 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                )}
                            >{f}</button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-gray-50 text-left">
                                <th onClick={() => toggleSort('name')} className="px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-800 select-none">
                                    <span className="flex items-center gap-1">Name <SortIcon field="name" /></span>
                                </th>
                                <th onClick={() => toggleSort('email')} className="px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-800 select-none">
                                    <span className="flex items-center gap-1">Email <SortIcon field="email" /></span>
                                </th>
                                {filter === 'all' && (
                                    <th onClick={() => toggleSort('role')} className="px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-800 select-none">
                                        <span className="flex items-center gap-1">Role <SortIcon field="role" /></span>
                                    </th>
                                )}
                                {(filter === 'all' || filter === 'student') && (
                                    <>
                                        <th onClick={() => toggleSort('quizCount')} className="px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-800 select-none">
                                            <span className="flex items-center gap-1">Quizzes <SortIcon field="quizCount" /></span>
                                        </th>
                                        <th onClick={() => toggleSort('totalScore')} className="px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-800 select-none">
                                            <span className="flex items-center gap-1">Total Score <SortIcon field="totalScore" /></span>
                                        </th>
                                    </>
                                )}
                                <th onClick={() => toggleSort('totalMeetings')} className="px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-800 select-none">
                                    <span className="flex items-center gap-1">Total Meetings <SortIcon field="totalMeetings" /></span>
                                </th>
                                {(filter === 'all' || filter === 'mentor') && (
                                    <th onClick={() => toggleSort('meetingsThisMonth')} className="px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-800 select-none">
                                        <span className="flex items-center gap-1">Meetings (Month) <SortIcon field="meetingsThisMonth" /></span>
                                    </th>
                                )}
                                <th onClick={() => toggleSort('joinedAt')} className="px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-800 select-none">
                                    <span className="flex items-center gap-1">Joined <SortIcon field="joinedAt" /></span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filtered.length === 0 ? (
                                <tr><td colSpan={8} className="px-6 py-10 text-center text-gray-400">No users found.</td></tr>
                            ) : filtered.map(user => (
                                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-3 font-semibold text-gray-800">{user.name}</td>
                                    <td className="px-6 py-3 text-gray-500">{user.email}</td>
                                    {filter === 'all' && (
                                        <td className="px-6 py-3">
                                            <span className={cn(
                                                "px-2 py-0.5 rounded-full text-xs font-bold capitalize",
                                                user.role === 'student' ? 'bg-blue-100 text-blue-700' :
                                                    user.role === 'mentor' ? 'bg-indigo-100 text-indigo-700' :
                                                        'bg-rose-100 text-rose-700'
                                            )}>{user.role}</span>
                                        </td>
                                    )}
                                    {(filter === 'all' || filter === 'student') && (
                                        <>
                                            <td className="px-6 py-3 font-semibold text-gray-700">{user.role === 'student' ? user.quizCount : '-'}</td>
                                            <td className="px-6 py-3 font-semibold text-purple-700">{user.role === 'student' ? user.totalScore : '-'}</td>
                                        </>
                                    )}
                                    <td className="px-6 py-3 font-semibold text-teal-700">{user.totalMeetings ?? 0}</td>
                                    {(filter === 'all' || filter === 'mentor') && (
                                        <td className="px-6 py-3 font-semibold text-indigo-700">{user.meetingsThisMonth}</td>
                                    )}
                                    <td className="px-6 py-3 text-gray-400 text-xs">
                                        {new Date(user.joinedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SuperAdminDashboard;
