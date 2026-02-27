import React, { useState, useEffect } from 'react';
import { Calendar, Clock, BookOpen, Award, CheckCircle, Video, TrendingUp, BarChart } from 'lucide-react';
import { cn } from '@/lib/utils';

// Mock Data
const mockQuizzes = [
    { id: 1, title: 'React Fundamentals', score: 92, maxScore: 100, date: 'Oct 24, 2023', duration: '15 mins', status: 'Passed' },
    { id: 2, title: 'Advanced JavaScript Concepts', score: 85, maxScore: 100, date: 'Oct 20, 2023', duration: '20 mins', status: 'Passed' },
    { id: 3, title: 'CSS Grid & Flexbox Masterclass', score: 68, maxScore: 100, date: 'Oct 15, 2023', duration: '25 mins', status: 'Needs Review' },
    { id: 4, title: 'Introduction to Algorithms', score: 98, maxScore: 100, date: 'Oct 10, 2023', duration: '30 mins', status: 'Passed' },
];

const mockMeetings = [
    {
        id: 1, title: 'Frontend Architecture Sync', mentor: 'Sarah Johnson', date: 'Yesterday', time: '10:00 AM', duration: '45 mins', topic: 'React Performance',
        summary: 'Discussed strategies for improving React rendering performance. Focus on useMemo, useCallback, and code splitting. Decided to migrate the data table to use virtualized lists.'
    },
    {
        id: 2, title: 'Weekly Mentorship Session', mentor: 'Michael Chen', date: 'Oct 22, 2023', time: '02:00 PM', duration: '60 mins', topic: 'Career Planning',
        summary: 'Reviewed long-term career goals. Created a study plan focusing on System Design and advanced algorithms for upcoming interviews. Set a milestone to complete 3 mock interviews next month.'
    },
    {
        id: 3, title: 'Code Review: E-commerce Cart', mentor: 'Sarah Johnson', date: 'Oct 18, 2023', time: '11:30 AM', duration: '30 mins', topic: 'State Management',
        summary: 'Walked through the Redux store implementation for the cart component. Identified an issue with stale state during checkout. Will refactor to use Redux Toolkit slices.'
    },
];

const mockEngagement = {
    totalHoursWeekly: 14.5,
    coursesCompleted: 3,
    activeDaysStreak: 5,
    lastActive: '2 hours ago',
    weeklyProgress: [
        { day: 'Mon', hours: 2.5 },
        { day: 'Tue', hours: 3.0 },
        { day: 'Wed', hours: 1.5 },
        { day: 'Thu', hours: 4.0 },
        { day: 'Fri', hours: 3.5 },
        { day: 'Sat', hours: 0 },
        { day: 'Sun', hours: 0 },
    ]
};

const History = () => {
    const [activeTab, setActiveTab] = useState('all'); // 'all', 'quizzes', 'meetings'
    const [expandedMeeting, setExpandedMeeting] = useState(null);

    // Dynamic Quiz History State
    const [quizHistory, setQuizHistory] = useState([]);
    const [loadingQuizzes, setLoadingQuizzes] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await axios.get("http://localhost:5000/api/quiz/history", {
                    headers: { Authorization: `Bearer ${token}` }
                });

                // Format the DB history into history objects for mapping
                const formattedHistory = res.data.map((session) => {
                    const maxScore = session.history.length * 10 || 10;
                    const passMark = maxScore * 0.7; // 70% to pass
                    const dateObj = new Date(session.createdAt);

                    return {
                        id: session._id,
                        title: session.topicId.toUpperCase(),
                        score: session.score,
                        maxScore: maxScore,
                        date: dateObj.toLocaleDateString(),
                        duration: `${session.history.length * 1.5} mins`, // Estimate time spent based on questions count
                        status: session.score >= passMark ? 'Passed' : 'Needs Review',
                        completed: session.completed
                    };
                });

                setQuizHistory(formattedHistory);
            } catch (err) {
                console.error("Error fetching quiz history:", err);
            } finally {
                setLoadingQuizzes(false);
            }
        };

        fetchHistory();
    }, []);

    const toggleMeetingSummary = (id) => {
        if (expandedMeeting === id) {
            setExpandedMeeting(null);
        } else {
            setExpandedMeeting(id);
        }
    };

    const renderEngagementChart = () => {
        const maxHours = Math.max(...mockEngagement.weeklyProgress.map(d => d.hours));

        return (
            <div className="flex items-end justify-between h-32 mt-6 gap-2">
                {mockEngagement.weeklyProgress.map((day, idx) => {
                    const heightPercent = maxHours > 0 ? (day.hours / maxHours) * 100 : 0;
                    return (
                        <div key={idx} className="flex flex-col items-center flex-1 group">
                            <div className="relative w-full flex justify-center h-full items-end pb-2">
                                <div
                                    className="w-full max-w-[40px] bg-purple-100 rounded-t-sm group-hover:bg-purple-200 transition-colors relative"
                                    style={{ height: `${Math.max(heightPercent, 5)}%` }} // Minimum 5% height for visibility
                                >
                                    <div
                                        className="absolute bottom-0 w-full bg-purple-500 rounded-t-sm transition-all duration-500"
                                        style={{ height: '100%' }}
                                    ></div>

                                    {/* Tooltip */}
                                    <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                                        {day.hours} hrs
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs text-gray-500 font-medium">{day.day}</span>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Your History</h1>
                <p className="text-gray-500 mt-1">Review your past performance, engagement, and meetings.</p>
            </div>

            {/* Engagement Overview Section */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col">
                    <div className="flex items-center justify-between mb-2">
                        <h2 className="text-lg font-bold text-gray-800 flex items-center">
                            <TrendingUp className="mr-2 text-purple-600" size={20} />
                            Learning Engagement
                        </h2>
                        <span className="text-sm font-medium text-gray-500">This Week</span>
                    </div>

                    <div className="flex items-baseline space-x-2 mb-4">
                        <span className="text-4xl font-extrabold text-gray-900">{mockEngagement.totalHoursWeekly}</span>
                        <span className="text-lg text-gray-500 font-medium">hours</span>
                    </div>

                    <div className="flex-1">
                        {renderEngagementChart()}
                    </div>
                </div>

                <div className="flex flex-col gap-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex-1 flex items-center">
                        <div className="p-4 bg-orange-50 text-orange-600 rounded-xl mr-4">
                            <Award size={28} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500 mb-1">Active Streak</p>
                            <div className="flex items-baseline space-x-1">
                                <span className="text-3xl font-bold text-gray-900">{mockEngagement.activeDaysStreak}</span>
                                <span className="text-gray-500 font-medium">days</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex-1 flex items-center">
                        <div className="p-4 bg-green-50 text-green-600 rounded-xl mr-4">
                            <BookOpen size={28} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500 mb-1">Courses Completed</p>
                            <span className="text-3xl font-bold text-gray-900">{mockEngagement.coursesCompleted}</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Tabs & Content */}
            <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between bg-gray-50">
                    <h2 className="text-lg font-bold text-gray-800">Activity Log</h2>
                    <div className="flex space-x-2 bg-gray-100 p-1 rounded-lg border border-gray-200">
                        <button
                            onClick={() => setActiveTab('all')}
                            className={cn(
                                "px-4 py-1.5 text-sm font-medium rounded-md transition-colors",
                                activeTab === 'all' ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                            )}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setActiveTab('quizzes')}
                            className={cn(
                                "px-4 py-1.5 text-sm font-medium rounded-md transition-colors",
                                activeTab === 'quizzes' ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                            )}
                        >
                            Quizzes
                        </button>
                        <button
                            onClick={() => setActiveTab('meetings')}
                            className={cn(
                                "px-4 py-1.5 text-sm font-medium rounded-md transition-colors",
                                activeTab === 'meetings' ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                            )}
                        >
                            Meetings
                        </button>
                    </div>
                </div>

                <div className="p-6">
                    <div className="space-y-6">
                        {/* Quizzes Section */}
                        {(activeTab === 'all' || activeTab === 'quizzes') && (
                            <div className="space-y-4">
                                {(activeTab === 'all' && quizHistory.length > 0) && (
                                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Past Quizzes</h3>
                                )}

                                {loadingQuizzes ? (
                                    <div className="text-center py-4 text-gray-500">Loading your history...</div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {quizHistory.map(quiz => (
                                            <div key={`quiz-${quiz.id}`} className="border border-gray-100 rounded-xl p-5 hover:border-purple-200 hover:shadow-sm transition-all group bg-white">
                                                <div className="flex justify-between items-start mb-3">
                                                    <div className="flex items-center space-x-3">
                                                        <div className={cn(
                                                            "p-2 rounded-lg",
                                                            quiz.score >= (quiz.maxScore * 0.7) ? "bg-green-50 text-green-600" : "bg-yellow-50 text-yellow-600"
                                                        )}>
                                                            <CheckCircle size={20} />
                                                        </div>
                                                        <div>
                                                            <h4 className="font-bold text-gray-900 group-hover:text-purple-700 transition-colors">{quiz.title} Quiz</h4>
                                                            <div className="flex items-center text-xs text-gray-500 mt-1 space-x-3">
                                                                <span className="flex items-center"><Calendar size={12} className="mr-1" /> {quiz.date}</span>
                                                                <span className="flex items-center"><Clock size={12} className="mr-1" /> {quiz.duration}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="mt-4 flex items-end justify-between">
                                                    <div>
                                                        <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wider">Score</div>
                                                        <div className="flex items-baseline space-x-1">
                                                            <span className={cn(
                                                                "text-2xl font-bold",
                                                                quiz.score >= (quiz.maxScore * 0.7) ? "text-green-600" : "text-yellow-600"
                                                            )}>{quiz.score}</span>
                                                            <span className="text-gray-400 font-medium">/{quiz.maxScore}</span>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col items-end gap-1">
                                                        <span className={cn(
                                                            "px-2.5 py-1 text-xs font-bold rounded-full",
                                                            quiz.status === 'Passed' ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                                                        )}>
                                                            {quiz.status}
                                                        </span>
                                                        {!quiz.completed && (
                                                            <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-sm">INCOMPLETE</span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Minimal progress bar */}
                                                <div className="w-full bg-gray-100 rounded-full h-1.5 mt-4">
                                                    <div
                                                        className={cn("h-1.5 rounded-full transition-all duration-500",
                                                            quiz.score >= (quiz.maxScore * 0.7) ? "bg-green-500" : "bg-yellow-500"
                                                        )}
                                                        style={{ width: `${(quiz.score / quiz.maxScore) * 100}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Meetings Section */}
                        {(activeTab === 'all' || activeTab === 'meetings') && (
                            <div className="space-y-4 mt-8">
                                {(activeTab === 'all' && mockMeetings.length > 0) && (
                                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2 pt-4 border-t border-gray-100">Previous Meetings</h3>
                                )}
                                <div className="space-y-3">
                                    {mockMeetings.map(meeting => (
                                        <div key={`meeting-${meeting.id}`} className="flex flex-col border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors bg-white overflow-hidden">
                                            <div className="flex items-center justify-between p-4">
                                                <div className="flex items-start space-x-4">
                                                    <div className="p-3 bg-blue-50 text-blue-600 rounded-lg shrink-0">
                                                        <Video size={20} />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-gray-900">{meeting.title}</h4>
                                                        <p className="text-sm text-gray-500 mt-0.5">Topic: {meeting.topic}</p>

                                                        <div className="flex items-center text-xs text-gray-500 mt-2 space-x-4">
                                                            <span className="flex items-center font-medium bg-gray-100 px-2 py-0.5 rounded text-gray-600">
                                                                With: {meeting.mentor}
                                                            </span>
                                                            <span className="flex items-center"><Calendar size={12} className="mr-1" /> {meeting.date}</span>
                                                            <span className="flex items-center"><Clock size={12} className="mr-1" /> {meeting.time} ({meeting.duration})</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={() => toggleMeetingSummary(meeting.id)}
                                                    className="hidden sm:flex px-4 py-2 border border-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-purple-50 hover:text-purple-700 hover:border-purple-200 transition-colors shrink-0"
                                                >
                                                    {expandedMeeting === meeting.id ? 'Close Summary' : 'View Summary'}
                                                </button>
                                            </div>

                                            {expandedMeeting === meeting.id && (
                                                <div className="px-6 py-4 bg-purple-50/50 border-t border-gray-100 animate-in slide-in-from-top-2 duration-200">
                                                    <h5 className="text-sm font-bold text-gray-900 mb-2">Meeting Notes & Summary</h5>
                                                    <p className="text-sm text-gray-700 leading-relaxed">
                                                        {meeting.summary}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {(activeTab === 'quizzes' && quizHistory.length === 0 && !loadingQuizzes) || (activeTab === 'meetings' && mockMeetings.length === 0) ? (
                            <div className="py-12 text-center">
                                <p className="text-gray-500">No {activeTab} history found.</p>
                            </div>
                        ) : null}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default History;
