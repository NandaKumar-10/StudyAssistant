import React, { useState } from 'react';
import { Users, TrendingUp, BookOpen, Clock, Award, ChevronRight, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

// Mock Data
const overallAnalytics = {
    totalStudents: 156,
    averageAttendance: 85,
    averageScore: 78,
    activeCourses: 24,
    recentActivity: "High"
};

const students = [
    {
        id: 1,
        name: "Alice Johnson",
        email: "alice@example.com",
        grade: "A",
        attendance: 92,
        coursesCompleted: 5,
        learningHours: 120,
        avatar: "AJ"
    },
    {
        id: 2,
        name: "Bob Smith",
        email: "bob@example.com",
        grade: "B+",
        attendance: 88,
        coursesCompleted: 3,
        learningHours: 85,
        avatar: "BS"
    },
    {
        id: 3,
        name: "Charlie Davis",
        email: "charlie@example.com",
        grade: "A-",
        attendance: 95,
        coursesCompleted: 6,
        learningHours: 150,
        avatar: "CD"
    },
    {
        id: 4,
        name: "Diana Prince",
        email: "diana@example.com",
        grade: "C",
        attendance: 70,
        coursesCompleted: 2,
        learningHours: 45,
        avatar: "DP"
    },
    {
        id: 5,
        name: "Ethan Hunt",
        email: "ethan@example.com",
        grade: "B",
        attendance: 82,
        coursesCompleted: 4,
        learningHours: 95,
        avatar: "EH"
    }
];

const AdminDashboard = () => {
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [hoveredStudent, setHoveredStudent] = useState(null);

    // activeStudent is either the clicked student, or the hovered student, or null
    const activeStudent = selectedStudent || hoveredStudent;

    return (
        <div className="max-w-7xl mx-auto flex flex-col h-[calc(100vh-theme(spacing.24))]">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Student Analytics Dashboard</h1>
                <p className="text-gray-600 mt-2">Monitor student progress and platform engagement.</p>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden">
                {/* Left Column - Student List */}
                <div className="lg:col-span-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <h2 className="font-semibold text-gray-800 flex items-center">
                            <Users size={18} className="mr-2 text-purple-600" />
                            Registered Students
                        </h2>
                        <span className="text-sm font-medium text-gray-500 bg-gray-200 px-2 py-1 rounded-full">
                            {students.length}
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2" onMouseLeave={() => setHoveredStudent(null)}>
                        <ul className="space-y-1">
                            {students.map((student) => (
                                <li
                                    key={student.id}
                                    onClick={() => setSelectedStudent(student)}
                                    onMouseEnter={() => setHoveredStudent(student)}
                                    className={cn(
                                        "block w-full text-left p-3 rounded-lg transition-all duration-200 group relative cursor-pointer",
                                        activeStudent?.id === student.id
                                            ? "bg-purple-50 border-purple-100"
                                            : "hover:bg-gray-50 border-transparent hover:border-gray-100",
                                        "border"
                                    )}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <div className={cn(
                                                "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors",
                                                activeStudent?.id === student.id
                                                    ? "bg-purple-600 text-white"
                                                    : "bg-purple-100 text-purple-700 group-hover:bg-purple-200"
                                            )}>
                                                {student.avatar}
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-semibold text-gray-900">{student.name}</h3>
                                                <p className="text-xs text-gray-500">{student.email}</p>
                                            </div>
                                        </div>

                                        <ChevronRight
                                            size={16}
                                            className={cn(
                                                "transition-transform duration-200",
                                                activeStudent?.id === student.id ? "text-purple-600 translate-x-1" : "text-transparent group-hover:text-gray-400"
                                            )}
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Right Column - Analytics Detail */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col transition-all duration-300">
                    <div className={cn(
                        "h-2",
                        activeStudent ? "bg-purple-500" : "bg-purple-200"
                    )}></div>

                    <div className="p-6 md:p-8 flex-1 overflow-y-auto">
                        {!activeStudent ? (
                            // Overall Analytics View
                            <div className="h-full flex flex-col justify-center animate-in fade-in duration-300">
                                <div className="text-center mb-8">
                                    <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <TrendingUp size={32} />
                                    </div>
                                    <h2 className="text-2xl font-bold text-gray-800">Overall Platform Analytics</h2>
                                    <p className="text-gray-500 mt-2">Click on a student in the list to see their individual performance.</p>
                                </div>

                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                                        <p className="text-sm text-gray-500 font-medium mb-1">Total Students</p>
                                        <p className="text-3xl font-bold text-gray-900">{overallAnalytics.totalStudents}</p>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                                        <p className="text-sm text-gray-500 font-medium mb-1">Avg. Attendance</p>
                                        <p className="text-3xl font-bold text-purple-600">{overallAnalytics.averageAttendance}%</p>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                                        <p className="text-sm text-gray-500 font-medium mb-1">Avg. Score</p>
                                        <p className="text-3xl font-bold text-gray-900">{overallAnalytics.averageScore}</p>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                                        <p className="text-sm text-gray-500 font-medium mb-1">Active Courses</p>
                                        <p className="text-3xl font-bold text-gray-900">{overallAnalytics.activeCourses}</p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            // Individual Student Analytics View
                            <div className="animate-in fade-in slide-in-from-right-4 duration-300 flex flex-col h-full">
                                {selectedStudent && (
                                    <button
                                        onClick={() => setSelectedStudent(null)}
                                        className="mb-6 flex items-center text-sm font-medium text-gray-500 hover:text-purple-600 transition-colors w-max group bg-gray-50 hover:bg-purple-50 px-3 py-1.5 rounded-lg border border-gray-100 hover:border-purple-100"
                                    >
                                        <ArrowLeft size={16} className="mr-1.5 transition-transform group-hover:-translate-x-1" />
                                        Back to Overall Analytics
                                    </button>
                                )}

                                <div className="flex items-start justify-between mb-8 pb-6 border-b border-gray-100">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-16 h-16 bg-purple-600 text-white rounded-full flex items-center justify-center text-xl font-bold shadow-md">
                                            {activeStudent.avatar}
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold text-gray-900">{activeStudent.name}</h2>
                                            <p className="text-gray-500 flex items-center">
                                                {activeStudent.email}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wide">
                                            Active Learner
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center">
                                        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg mr-4">
                                            <Award size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500 font-medium">Current Grade</p>
                                            <p className="text-2xl font-bold text-gray-900">{activeStudent.grade}</p>
                                        </div>
                                    </div>

                                    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center">
                                        <div className="p-3 bg-purple-50 text-purple-600 rounded-lg mr-4">
                                            <TrendingUp size={24} />
                                        </div>
                                        <div className="w-full">
                                            <div className="flex justify-between items-end mb-1">
                                                <p className="text-sm text-gray-500 font-medium">Attendance</p>
                                                <p className="text-lg font-bold text-gray-900">{activeStudent.attendance}%</p>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div
                                                    className={cn(
                                                        "h-2 rounded-full",
                                                        activeStudent.attendance >= 90 ? "bg-green-500" :
                                                            activeStudent.attendance >= 75 ? "bg-yellow-500" : "bg-red-500"
                                                    )}
                                                    style={{ width: `${activeStudent.attendance}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center">
                                        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg mr-4">
                                            <BookOpen size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500 font-medium">Courses Completed</p>
                                            <p className="text-2xl font-bold text-gray-900">{activeStudent.coursesCompleted}</p>
                                        </div>
                                    </div>

                                    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center">
                                        <div className="p-3 bg-amber-50 text-amber-600 rounded-lg mr-4">
                                            <Clock size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500 font-medium">Learning Hours</p>
                                            <p className="text-2xl font-bold text-gray-900">{activeStudent.learningHours}h</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                                    <h3 className="font-semibold text-gray-800 mb-4">Recent Activity Logs</h3>
                                    <ul className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-300 before:to-transparent">
                                        <li className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                            <div className="flex items-center justify-center w-4 h-4 rounded-full border-2 border-white bg-purple-500 text-gray-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2"></div>
                                            <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1rem)] p-3 rounded bg-white shadow-sm border border-gray-200">
                                                <div className="flex justify-between items-center mb-1">
                                                    <span className="font-semibold text-sm text-gray-800">Completed Quiz</span>
                                                    <span className="text-xs text-gray-500">2 hrs ago</span>
                                                </div>
                                                <p className="text-xs text-gray-600">Scored 92% in "Advanced React Patterns"</p>
                                            </div>
                                        </li>
                                        <li className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                            <div className="flex items-center justify-center w-4 h-4 rounded-full border-2 border-white bg-gray-300 text-gray-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2"></div>
                                            <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1rem)] p-3 rounded bg-white shadow-sm border border-gray-200">
                                                <div className="flex justify-between items-center mb-1">
                                                    <span className="font-semibold text-sm text-gray-800">Joined Meeting</span>
                                                    <span className="text-xs text-gray-500">Yesterday</span>
                                                </div>
                                                <p className="text-xs text-gray-600">Attended "Weekly Mentorship Sync"</p>
                                            </div>
                                        </li>
                                    </ul>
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
