import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Video, User, X, XCircle, CheckCircle2, AlertCircle } from 'lucide-react';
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

    // Parse meeting datetime (supports 'HH:MM' 24h and 'H:MM AM/PM' 12h)
    const parseMeetingTime = (dateStr, timeStr) => {
        if (!dateStr || !timeStr) return null;
        try {
            // Try ISO first
            const iso = new Date(`${dateStr}T${timeStr}`);
            if (!isNaN(iso)) return iso;
            // Handle 12-hour format e.g. "2:30 PM"
            const [timePart, meridiem] = timeStr.split(' ');
            let [h, m] = timePart.split(':').map(Number);
            if (meridiem === 'PM' && h !== 12) h += 12;
            if (meridiem === 'AM' && h === 12) h = 0;
            const dt = new Date(dateStr);
            dt.setHours(h, m, 0, 0);
            return isNaN(dt) ? null : dt;
        } catch (e) { return null; }
    };

    const canJoinMeeting = (dateStr, timeStr) => {
        const mt = parseMeetingTime(dateStr, timeStr);
        if (!mt) return true;
        const now = new Date();
        // Allow joining from 5 min before until 60 min after start
        return now >= mt - 300000 && now <= mt.getTime() + 3600000;
    };

    // Returns 'upcoming' | 'joinable' | 'finished' | 'missed' | 'cancelled' | 'completed'
    const getMeetingState = (meeting) => {
        if (meeting.status === 'cancelled') return 'cancelled';
        if (meeting.status === 'completed') return 'completed';
        const mt = parseMeetingTime(meeting.date, meeting.time);
        if (!mt) return meeting.status;
        const now = new Date();
        const meetingEndWindow = mt.getTime() + 3600000; // 60 min after start
        const joinWindow = mt.getTime() - 300000;       // 5 min before start
        if (now < joinWindow) return 'upcoming';
        if (now <= meetingEndWindow) return 'joinable';
        // Past the end window
        return joinedMeetings[meeting.meetingId] ? 'finished' : 'missed';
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
                            const isOwner = currentUser?.id === meeting.owner?._id;
                            const otherUser = isOwner ? meeting.participant : meeting.owner;
                            const state = getMeetingState(meeting);

                            const statusConfig = {
                                upcoming: { label: 'Upcoming', cls: 'bg-green-100 text-green-800', icon: null },
                                joinable: { label: 'Live Now', cls: 'bg-purple-100 text-purple-800', icon: null },
                                finished: { label: 'Finished', cls: 'bg-blue-100 text-blue-800', icon: <CheckCircle2 size={12} className="mr-1" /> },
                                missed: { label: 'Missed', cls: 'bg-orange-100 text-orange-800', icon: <AlertCircle size={12} className="mr-1" /> },
                                completed: { label: 'Completed', cls: 'bg-gray-100 text-gray-800', icon: null },
                                cancelled: { label: 'Cancelled', cls: 'bg-red-100 text-red-800', icon: null },
                            };
                            const { label, cls, icon } = statusConfig[state] || statusConfig.upcoming;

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
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${cls}`}>
                                            {icon}{label}
                                        </span>

                                        {state === 'cancelled' && meeting.cancellationReason && (
                                            <div className="text-xs text-red-500 max-w-xs text-right mt-1">
                                                Reason: {meeting.cancellationReason}
                                            </div>
                                        )}

                                        {state === 'missed' && (
                                            <div className="text-xs text-orange-500 max-w-xs text-right mt-1">
                                                You didn't attend this session.
                                            </div>
                                        )}

                                        {(state === 'upcoming' || state === 'joinable') && (
                                            <div className="flex gap-2">
                                                {state === 'upcoming' && (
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
                                                    onClick={() => state === 'joinable' && handleJoin(meeting.meetingId)}
                                                    disabled={state !== 'joinable'}
                                                    className={`mt-2 flex items-center gap-2 px-4 py-2 font-medium rounded-lg transition-colors text-sm ${state !== 'joinable'
                                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                                            : joinedMeetings[meeting.meetingId]
                                                                ? 'bg-green-600 hover:bg-green-700 text-white'
                                                                : 'bg-purple-600 hover:bg-purple-700 text-white'
                                                        }`}
                                                >
                                                    <Video size={16} />
                                                    {state !== 'joinable' ? 'Starts Soon' : joinedMeetings[meeting.meetingId] ? 'Rejoin Session' : 'Join Session'}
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
