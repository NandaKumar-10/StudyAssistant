import React, { useState, useEffect } from 'react';
import {
    Users, TrendingUp, BookOpen, Video,
    ChevronRight, ArrowLeft, Brain, BarChart2,
    Calendar, Loader2, Target
} from 'lucide-react';
import { cn } from '@/lib/utils';

const API = import.meta.env.VITE_API_URL;

const SKILL_META = {
    conceptual: { label: 'Conceptual', bar: 'bg-blue-500', text: 'text-blue-700', bg: 'bg-blue-50' },
    problem_solving: { label: 'Problem Solving', bar: 'bg-purple-500', text: 'text-purple-700', bg: 'bg-purple-50' },
    syntax: { label: 'Syntax', bar: 'bg-yellow-500', text: 'text-yellow-700', bg: 'bg-yellow-50' },
    debugging: { label: 'Debugging', bar: 'bg-red-500', text: 'text-red-700', bg: 'bg-red-50' },
    best_practices: { label: 'Best Practices', bar: 'bg-green-500', text: 'text-green-700', bg: 'bg-green-50' },
    architecture: { label: 'Architecture', bar: 'bg-indigo-500', text: 'text-indigo-700', bg: 'bg-indigo-50' },
};

const ScoreRing = ({ pct }) => {
    const size = 80;
    const r = 30;
    const circ = 2 * Math.PI * r;
    const offset = circ - (pct / 100) * circ;
    const color = pct >= 80 ? '#16a34a' : pct >= 60 ? '#d97706' : '#dc2626';
    return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <circle cx={40} cy={40} r={r} fill="none" stroke="#f3f4f6" strokeWidth={8} />
            <circle
                cx={40} cy={40} r={r} fill="none" stroke={color} strokeWidth={8}
                strokeDasharray={circ} strokeDashoffset={offset}
                strokeLinecap="round" transform="rotate(-90 40 40)"
                style={{ transition: 'stroke-dashoffset 0.8s ease' }}
            />
            <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle"
                fontSize="14" fontWeight="bold" fill={color}>
                {pct}%
            </text>
        </svg>
    );
};

const AdminDashboard = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedStudent, setSelectedStudent] = useState(null);

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API}/api/contact/my-students`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) setStudents(await res.json());
            } catch (error) {
                console.error("Failed to fetch students:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStudents();
    }, []);

    if (loading) return (
        <div className="w-full h-full min-h-[50vh] flex items-center justify-center text-gray-500 gap-2">
            <Loader2 size={20} className="animate-spin" /> Loading student analytics…
        </div>
    );

    const s = selectedStudent;

    return (
        <div className="max-w-7xl mx-auto flex flex-col h-[calc(100vh-theme(spacing.24))]">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800">My Students' Analytics</h1>
                <p className="text-gray-500 mt-1">Quiz performance and meeting attendance for each student.</p>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden">

                {/* ── Left: Student List ── */}
                <div className="lg:col-span-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                            <Users size={18} className="text-purple-600" /> My Students
                        </h2>
                        <span className="text-sm font-bold text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">
                            {students.length}
                        </span>
                    </div>

                    <ul className="flex-1 overflow-y-auto p-2 space-y-1">
                        {students.length === 0 ? (
                            <li className="flex flex-col items-center justify-center py-12 text-gray-400 text-sm">
                                <Users size={32} className="opacity-20 mb-2" />
                                No students yet
                            </li>
                        ) : students.map(student => (
                            <li
                                key={student.id}
                                onClick={() => setSelectedStudent(student)}
                                className={cn(
                                    'flex items-center justify-between px-3 py-3 rounded-lg cursor-pointer border transition-all group',
                                    s?.id === student.id
                                        ? 'bg-purple-50 border-purple-200'
                                        : 'border-transparent hover:bg-gray-50 hover:border-gray-100'
                                )}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={cn(
                                        'w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm',
                                        s?.id === student.id ? 'bg-purple-600 text-white' : 'bg-purple-100 text-purple-700'
                                    )}>
                                        {student.avatar}
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900">{student.name}</p>
                                        <p className="text-xs text-gray-400">{student.email}</p>
                                    </div>
                                </div>
                                <ChevronRight size={15} className={cn('transition-colors', s?.id === student.id ? 'text-purple-500' : 'text-transparent group-hover:text-gray-300')} />
                            </li>
                        ))}
                    </ul>
                </div>

                {/* ── Right: Detail ── */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                    <div className={cn('h-1.5', s ? 'bg-purple-500' : 'bg-purple-100')} />

                    <div className="p-6 flex-1 overflow-y-auto">
                        {!s ? (
                            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400">
                                <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mb-4">
                                    <TrendingUp size={28} className="text-purple-300" />
                                </div>
                                <p className="font-semibold text-gray-600 text-lg">Select a student</p>
                                <p className="text-sm mt-1">Click a student on the left to view their quiz scores and meetings.</p>

                                {/* Summary stats */}
                                {students.length > 0 && (
                                    <div className="grid grid-cols-2 gap-4 mt-8 w-full max-w-sm">
                                        <div className="bg-purple-50 p-4 rounded-xl text-center">
                                            <p className="text-2xl font-bold text-purple-700">{students.length}</p>
                                            <p className="text-xs text-gray-500 mt-1">Total Students</p>
                                        </div>
                                        <div className="bg-indigo-50 p-4 rounded-xl text-center">
                                            <p className="text-2xl font-bold text-indigo-700">
                                                {students.reduce((a, s) => a + (s.meetingStats?.attended || 0), 0)}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">Meetings Attended</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {/* Back + header */}
                                <button
                                    onClick={() => setSelectedStudent(null)}
                                    className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-purple-600 transition-colors group"
                                >
                                    <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
                                    All students
                                </button>

                                <div className="flex items-center gap-4 pb-5 border-b border-gray-100">
                                    <div className="w-14 h-14 bg-purple-600 text-white rounded-full flex items-center justify-center text-lg font-bold shadow">
                                        {s.avatar}
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900">{s.name}</h2>
                                        <p className="text-sm text-gray-400">{s.email}</p>
                                    </div>
                                </div>

                                {/* ── Quiz Score Summary ── */}
                                <div>
                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                        <Brain size={14} className="text-purple-500" /> Quiz Performance
                                    </h3>
                                    {s.quizStats.totalQuizzes === 0 ? (
                                        <div className="bg-gray-50 rounded-xl p-6 text-center text-gray-400 text-sm border border-dashed border-gray-200">
                                            No quizzes attempted yet.
                                        </div>
                                    ) : (
                                        <div className="bg-purple-50 rounded-xl p-5 flex items-center gap-8">
                                            <ScoreRing pct={s.quizStats.avgPercent ?? 0} />
                                            <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                                                <div>
                                                    <p className="text-gray-400 text-xs">Quizzes taken</p>
                                                    <p className="font-bold text-gray-800 text-lg">{s.quizStats.totalQuizzes}</p>
                                                </div>
                                                <div>
                                                    <p className="text-gray-400 text-xs">Total points</p>
                                                    <p className="font-bold text-gray-800 text-lg">{s.quizStats.totalScore} / {s.quizStats.maxPossible}</p>
                                                </div>
                                                <div>
                                                    <p className="text-gray-400 text-xs">Avg. score</p>
                                                    <p className={cn("font-bold text-lg",
                                                        s.quizStats.avgPercent >= 80 ? 'text-green-600' :
                                                            s.quizStats.avgPercent >= 60 ? 'text-amber-600' : 'text-red-600'
                                                    )}>
                                                        {s.quizStats.avgPercent}%
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* ── Skill Breakdown ── */}
                                {s.quizStats.skillBreakdown.length > 0 && (
                                    <div>
                                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                            <Target size={14} className="text-indigo-500" /> Skill Breakdown
                                        </h3>
                                        <div className="space-y-3">
                                            {s.quizStats.skillBreakdown.map(({ skill, totalPoints, sessions }) => {
                                                const meta = SKILL_META[skill] || { label: skill, bar: 'bg-gray-500', text: 'text-gray-700', bg: 'bg-gray-50' };
                                                const maxPerSession = 120; // 12 q × 10 pts
                                                const pct = Math.min(100, Math.round((totalPoints / (sessions * maxPerSession)) * 100));
                                                return (
                                                    <div key={skill} className={cn('p-3 rounded-xl', meta.bg)}>
                                                        <div className="flex justify-between items-center mb-1.5">
                                                            <span className={cn('text-xs font-bold', meta.text)}>{meta.label}</span>
                                                            <span className="text-xs text-gray-500">{totalPoints} pts · {sessions} quiz{sessions !== 1 ? 'zes' : ''}</span>
                                                        </div>
                                                        <div className="w-full bg-white/60 rounded-full h-2">
                                                            <div
                                                                className={cn('h-2 rounded-full transition-all duration-700', meta.bar)}
                                                                style={{ width: `${pct}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* ── Recent Quiz Sessions ── */}
                                {s.quizStats.recentSessions.length > 0 && (
                                    <div>
                                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                            <BarChart2 size={14} className="text-purple-500" /> Recent Quizzes
                                        </h3>
                                        <div className="space-y-2">
                                            {s.quizStats.recentSessions.map((sess, i) => {
                                                const pct = sess.total > 0 ? Math.round((sess.score / sess.total) * 100) : 0;
                                                return (
                                                    <div key={i} className="flex items-center gap-3 bg-gray-50 rounded-lg px-4 py-2.5 border border-gray-100">
                                                        <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                                                            pct >= 80 ? 'bg-green-100 text-green-700' :
                                                                pct >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                                                        )}>
                                                            {pct}%
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-semibold text-gray-800 capitalize truncate">{sess.topicId || 'Quiz'}</p>
                                                            <p className="text-xs text-gray-400">{sess.score} / {sess.total} points</p>
                                                        </div>
                                                        <span className="text-xs text-gray-400 shrink-0">
                                                            {new Date(sess.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* ── Meetings ── */}
                                <div>
                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                        <Video size={14} className="text-indigo-500" /> Meetings
                                    </h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-indigo-50 rounded-xl p-4 flex items-center gap-4">
                                            <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center shrink-0">
                                                <Video size={18} />
                                            </div>
                                            <div>
                                                <p className="text-2xl font-bold text-indigo-700">{s.meetingStats.attended}</p>
                                                <p className="text-xs text-gray-500">Attended</p>
                                            </div>
                                        </div>
                                        <div className="bg-purple-50 rounded-xl p-4 flex items-center gap-4">
                                            <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center shrink-0">
                                                <Calendar size={18} />
                                            </div>
                                            <div>
                                                <p className="text-2xl font-bold text-purple-700">{s.meetingStats.upcoming}</p>
                                                <p className="text-xs text-gray-500">Upcoming</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
