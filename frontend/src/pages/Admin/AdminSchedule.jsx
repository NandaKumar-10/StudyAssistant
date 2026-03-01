import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, User, Video, ChevronRight, UserCircle, X, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const API = import.meta.env.VITE_API_URL;

const AdminSchedule = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const currentUser = JSON.parse(localStorage.getItem('user') || 'null');
    const [schedule, setSchedule] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [selectedMeetingId, setSelectedMeetingId] = useState(null);
    const [joinedMeetings, setJoinedMeetings] = useState(() => {
        const saved = localStorage.getItem('joined_meetings');
        return saved ? JSON.parse(saved) : {};
    });

    const fetchSchedule = async () => {
        if (!token) return;
        try {
            const res = await fetch(`${API}/api/meetings/scheduled`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setSchedule(data.schedule || []);
            }
        } catch (error) {
            console.error("Failed to fetch schedule", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSchedule();
    }, [token]);

    const handleJoinMeeting = (meetingId) => {
        const newJoined = { ...joinedMeetings, [meetingId]: true };
        setJoinedMeetings(newJoined);
        localStorage.setItem('joined_meetings', JSON.stringify(newJoined));
        navigate(`/meeting/${meetingId}`); // Navigate to existing meeting room
    };

    const canJoinMeeting = (dateStr, timeStr) => {
        if (!dateStr || !timeStr) return true;
        try {
            const meetingTime = new Date(`${dateStr}T${timeStr}`);
            const now = new Date();
            // Allow joining if current time is within 5 minutes (300,000 ms) before the meeting
            return now.getTime() >= (meetingTime.getTime() - 300000);
        } catch (e) {
            return true;
        }
    };

    const handleCancel = async (e) => {
        e.preventDefault();
        if (!selectedMeetingId) return;

        setCancelling(true);
        try {
            const res = await fetch(`${API}/api/meetings/scheduled/${selectedMeetingId}/cancel`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ reason: cancelReason })
            });
            if (res.ok) {
                setShowCancelModal(false);
                setCancelReason('');
                setSelectedMeetingId(null);
                fetchSchedule(); // Refresh the list
            }
        } catch (error) {
            console.error('Failed to cancel meeting:', error);
        } finally {
            setCancelling(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'upcoming':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'completed':
                return 'bg-gray-100 text-gray-800 border-gray-200';
            case 'cancelled':
                return 'bg-red-100 text-red-800 border-red-200';
            default:
                return 'bg-blue-100 text-blue-800 border-blue-200';
        }
    };

    if (loading) {
        return (
            <div className="w-full h-full flex items-center justify-center">
                <p className="text-gray-500">Loading schedule...</p>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto flex flex-col h-full space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Schedule</h1>
                    <p className="text-gray-500 mt-1">Manage your upcoming classes and student meetings.</p>
                </div>
                <div className="flex items-center space-x-3 bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
                    <div className="px-4 py-2 bg-purple-50 text-purple-700 rounded-md font-medium">
                        <span className="text-xl font-bold">{schedule.length}</span> classes scheduled
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-1 flex flex-col">
                <div className="p-6 border-b border-gray-100 bg-gray-50 shrink-0">
                    <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                        <Calendar className="mr-2 text-purple-600" size={20} />
                        Upcoming Classes
                    </h2>
                </div>

                <div className="divide-y divide-gray-100 overflow-y-auto flex-1">
                    {schedule.map((session) => {
                        const isOwner = currentUser?.id === session.owner?._id;
                        const studentDetails = isOwner ? session.participant : session.owner;

                        const isJoinable = canJoinMeeting(session.date, session.time);
                        const hasJoined = joinedMeetings[session.meetingId];

                        return (
                            <div key={session._id} className="p-6 hover:bg-gray-50 transition-colors duration-200">
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">

                                    {/* Time & Date */}
                                    <div className="flex flex-col space-y-2 lg:w-48 shrink-0">
                                        <div className="flex items-center text-gray-900 font-medium">
                                            <Calendar size={16} className="mr-2 text-gray-400" />
                                            {session.date}
                                        </div>
                                        <div className="flex items-center text-gray-600 text-sm">
                                            <Clock size={16} className="mr-2 text-gray-400" />
                                            {session.time}
                                        </div>
                                    </div>

                                    {/* Class Details */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center space-x-3 mb-2">
                                            <h3 className="text-lg font-bold text-gray-900 truncate">{session.topic || 'Study Session'}</h3>
                                            <span className={cn(
                                                "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize",
                                                getStatusColor(session.status)
                                            )}>
                                                {session.status}
                                            </span>
                                        </div>

                                        <div className="flex items-center space-x-2 mt-3">
                                            <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">
                                                {studentDetails?.avatar || 'S'}
                                            </div>
                                            <span className="text-sm font-medium text-gray-700">{studentDetails?.name || 'Unknown Student'}</span>
                                        </div>
                                        {session.status === 'cancelled' && session.cancellationReason && (
                                            <div className="text-sm text-red-500 mt-2 bg-red-50 p-2 rounded-lg border border-red-100">
                                                <span className="font-semibold">Cancellation Reason:</span> {session.cancellationReason}
                                            </div>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    {session.status !== 'cancelled' && (
                                        <div className="flex items-center shrink-0 gap-3">
                                            {session.status === 'upcoming' && (
                                                <button
                                                    onClick={() => {
                                                        setSelectedMeetingId(session._id);
                                                        setShowCancelModal(true);
                                                    }}
                                                    className="flex items-center justify-center w-full lg:w-auto px-4 py-2 bg-white border border-red-200 hover:bg-red-50 text-red-600 font-medium rounded-lg transition-colors text-sm shadow-sm"
                                                >
                                                    <XCircle size={16} className="mr-2" /> Cancel
                                                </button>
                                            )}
                                            <button
                                                onClick={() => isJoinable && handleJoinMeeting(session.meetingId)}
                                                disabled={!isJoinable}
                                                className={`flex items-center justify-center w-full lg:w-auto px-5 py-2.5 font-medium rounded-lg transition-colors shadow-sm group ${!isJoinable
                                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                                        : hasJoined
                                                            ? 'bg-green-600 hover:bg-green-700 text-white'
                                                            : 'bg-purple-600 hover:bg-purple-700 text-white'
                                                    }`}
                                            >
                                                <Video size={18} className="mr-2" />
                                                {!isJoinable ? 'Starts Soon' : hasJoined ? 'In Progress (Rejoin)' : 'Join Meeting'}
                                                {isJoinable && <ChevronRight size={18} className="ml-1 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-1 transition-all" />}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )
                    })}

                    {schedule.length === 0 && (
                        <div className="p-12 text-center text-gray-500 flex flex-col items-center">
                            <Calendar size={48} className="text-gray-300 mb-4" />
                            <p className="text-lg font-medium text-gray-900">No upcoming classes</p>
                            <p className="mt-1">Your schedule is clear for now.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Cancel Meeting Modal */}
            {showCancelModal && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm rounded-xl">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-bold flex items-center text-gray-800">
                                <XCircle className="mr-2 text-red-600" />
                                Cancel Meeting
                            </h2>
                            <button onClick={() => setShowCancelModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleCancel}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Cancellation</label>
                                    <textarea
                                        required
                                        value={cancelReason}
                                        onChange={(e) => setCancelReason(e.target.value)}
                                        placeholder="Please provide a reason..."
                                        rows={4}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-400 outline-none resize-none"
                                    />
                                </div>
                            </div>
                            <div className="mt-6 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowCancelModal(false)}
                                    className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50"
                                >
                                    Close
                                </button>
                                <button
                                    type="submit"
                                    disabled={cancelling || !cancelReason.trim()}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center disabled:opacity-50"
                                >
                                    {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminSchedule;
