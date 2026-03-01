import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Video, User, X, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL;

const StudentSchedule = () => {
    const [meetings, setMeetings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [selectedMeetingId, setSelectedMeetingId] = useState(null);
    const [joinedMeetings, setJoinedMeetings] = useState(() => {
        const saved = localStorage.getItem('joined_meetings');
        return saved ? JSON.parse(saved) : {};
    });

    const token = localStorage.getItem('token');
    const currentUser = JSON.parse(localStorage.getItem('user') || 'null');
    const navigate = useNavigate();

    const fetchSchedule = async () => {
        if (!token) return;
        try {
            const res = await fetch(`${API}/api/meetings/scheduled`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setMeetings(data.schedule || []);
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

    const handleJoin = (meetingId) => {
        const newJoined = { ...joinedMeetings, [meetingId]: true };
        setJoinedMeetings(newJoined);
        localStorage.setItem('joined_meetings', JSON.stringify(newJoined));
        navigate(`/meeting/${meetingId}`);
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

    if (loading) {
        return (
            <div className="w-full h-full flex items-center justify-center">
                <p className="text-gray-500">Loading schedule...</p>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                    <Calendar className="text-purple-600" size={32} /> My Schedule
                </h1>
                <p className="text-gray-500 mt-1">View your upcoming study sessions and meetings.</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {meetings.length === 0 ? (
                    <div className="p-12 text-center text-gray-400">
                        <Calendar className="mx-auto mb-4 opacity-50" size={48} />
                        <h3 className="text-lg font-medium text-gray-600">No upcoming meetings</h3>
                        <p className="mt-1">You haven't scheduled any sessions yet.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {meetings.map((meeting) => {
                            // Find out who the other person is
                            const isOwner = currentUser?.id === meeting.owner?._id;
                            const otherUser = isOwner ? meeting.participant : meeting.owner;

                            const isJoinable = canJoinMeeting(meeting.date, meeting.time);
                            const hasJoined = joinedMeetings[meeting.meetingId];

                            return (
                                <div key={meeting._id} className="p-5 hover:bg-gray-50 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-gray-800">{meeting.topic || 'Study Session'}</h3>
                                        <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500">
                                            <div className="flex items-center gap-1.5 bg-purple-50 text-purple-700 px-2.5 py-1 rounded-md font-medium">
                                                <Calendar size={14} /> {meeting.date}
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Clock size={16} className="text-purple-400" /> {meeting.time}
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <User size={16} className="text-purple-400" />
                                                Meeting with <span className="font-semibold text-gray-700 ml-1">{otherUser?.name || 'Unknown User'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:items-end gap-2 shrink-0">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${meeting.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                            meeting.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                                                'bg-green-100 text-green-800'
                                            }`}>
                                            {meeting.status}
                                        </span>
                                        {meeting.status === 'cancelled' && meeting.cancellationReason && (
                                            <div className="text-xs text-red-500 max-w-xs text-right mt-1">
                                                Reason: {meeting.cancellationReason}
                                            </div>
                                        )}
                                        {meeting.status !== 'cancelled' && (
                                            <div className="flex gap-2">
                                                {meeting.status === 'upcoming' && (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedMeetingId(meeting._id);
                                                            setShowCancelModal(true);
                                                        }}
                                                        className="mt-2 flex items-center gap-2 px-4 py-2 bg-white border border-red-200 hover:bg-red-50 text-red-600 font-medium rounded-lg transition-colors text-sm"
                                                    >
                                                        <XCircle size={16} /> Cancel
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => isJoinable && handleJoin(meeting.meetingId)}
                                                    disabled={!isJoinable}
                                                    className={`mt-2 flex items-center gap-2 px-4 py-2 font-medium rounded-lg transition-colors text-sm ${!isJoinable
                                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                                            : hasJoined
                                                                ? 'bg-green-600 hover:bg-green-700 text-white'
                                                                : 'bg-purple-600 hover:bg-purple-700 text-white'
                                                        }`}
                                                >
                                                    <Video size={16} />
                                                    {!isJoinable ? 'Starts Soon' : hasJoined ? 'In Progress (Rejoin)' : 'Join Session'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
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

export default StudentSchedule;
