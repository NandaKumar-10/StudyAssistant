import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, User, Video, ChevronRight, UserCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

// Mock schedule data
const mockSchedule = [
    {
        id: 'class-1',
        title: 'Advanced React Patterns',
        student: 'Sarah Johnson',
        avatar: 'S',
        date: 'Today',
        time: '10:00 AM - 11:30 AM',
        status: 'upcoming',
        topic: 'Custom Hooks & Context API',
    },
    {
        id: 'class-2',
        title: 'Data Structures Foundation',
        student: 'Michael Chen',
        avatar: 'M',
        date: 'Today',
        time: '02:00 PM - 03:00 PM',
        status: 'upcoming',
        topic: 'Binary Search Trees',
    },
    {
        id: 'class-3',
        title: 'System Design Interview Prep',
        student: 'Emily Rodriguez',
        avatar: 'E',
        date: 'Tomorrow',
        time: '09:00 AM - 10:30 AM',
        status: 'scheduled',
        topic: 'Distributed Caching',
    },
    {
        id: 'class-4',
        title: 'Backend Node.js API',
        student: 'David Kim',
        avatar: 'D',
        date: 'Tomorrow',
        time: '01:00 PM - 02:00 PM',
        status: 'scheduled',
        topic: 'Authentication & JWT',
    },
    {
        id: 'class-5',
        title: 'Frontend Performance',
        student: 'Jessica Lee',
        avatar: 'J',
        date: 'Oct 28, 2023',
        time: '11:00 AM - 12:00 PM',
        status: 'scheduled',
        topic: 'Web Vitals & Optimization',
    }
];

const AdminSchedule = () => {
    const navigate = useNavigate();

    const handleJoinMeeting = (classId) => {
        // In a real app, we might pass the classId to the meeting room or generate a unique URL,
        // but for now we'll route to the common admin meetings page.
        navigate('/admin/meetings');
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'upcoming':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'scheduled':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'completed':
                return 'bg-gray-100 text-gray-800 border-gray-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <div className="max-w-5xl mx-auto flex flex-col h-full space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Schedule</h1>
                    <p className="text-gray-500 mt-1">Manage your upcoming classes and student meetings.</p>
                </div>
                <div className="flex items-center space-x-3 bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
                    <div className="px-4 py-2 bg-purple-50 text-purple-700 rounded-md font-medium">
                        <span className="text-xl font-bold">{mockSchedule.length}</span> classes scheduled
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
                    {mockSchedule.map((session) => (
                        <div key={session.id} className="p-6 hover:bg-gray-50 transition-colors duration-200">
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
                                        <h3 className="text-lg font-bold text-gray-900 truncate">{session.title}</h3>
                                        <span className={cn(
                                            "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize",
                                            getStatusColor(session.status)
                                        )}>
                                            {session.status}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-500 line-clamp-1 mb-3">Topic: {session.topic}</p>

                                    <div className="flex items-center space-x-2">
                                        <div className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-xs font-bold">
                                            {session.avatar}
                                        </div>
                                        <span className="text-sm font-medium text-gray-700">{session.student}</span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center shrink-0">
                                    <button
                                        onClick={() => handleJoinMeeting(session.id)}
                                        className="flex items-center justify-center w-full lg:w-auto px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium shadow-sm group"
                                    >
                                        <Video size={18} className="mr-2" />
                                        Join Meeting
                                        <ChevronRight size={18} className="ml-1 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-1 transition-all" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}

                    {mockSchedule.length === 0 && (
                        <div className="p-12 text-center text-gray-500">
                            <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
                            <p className="text-lg font-medium text-gray-900">No upcoming classes</p>
                            <p className="mt-1">Your schedule is clear for now.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminSchedule;
