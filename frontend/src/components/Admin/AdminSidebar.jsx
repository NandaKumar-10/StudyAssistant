import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    User,
    Users,
    Calendar,
    Video,
    MessageCircle,
    ChevronLeft,
    ChevronRight,
    LogOut,
    BookOpen
} from 'lucide-react';
import { cn } from '@/lib/utils';

const AdminSidebar = () => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const navigate = useNavigate();

    const toggleSidebar = () => {
        setIsCollapsed(!isCollapsed);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const navItems = [
        { name: 'Profile', path: '/mentor/profile', icon: User },
        { name: 'My Students', path: '/mentor/dashboard', icon: Users },
        { name: 'Schedule', path: '/mentor/schedule', icon: Calendar },
        { name: 'Meetings', path: '/mentor/meetings', icon: Video },
        { name: 'Chats', path: '/mentor/chats', icon: MessageCircle },
        { name: 'Create Quiz', path: '/mentor/create-quiz', icon: BookOpen },
    ];

    return (
        <div
            className={cn(
                "h-screen bg-white border-r border-gray-200 shadow-sm flex flex-col transition-all duration-300 relative",
                isCollapsed ? "w-20" : "w-64"
            )}
        >
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
                {!isCollapsed && (
                    <span className="font-bold text-xl text-purple-600 truncate">Mentor Panel</span>
                )}
                <button
                    onClick={toggleSidebar}
                    className="p-2 rounded-full hover:bg-gray-100 text-gray-600 transition-colors"
                >
                    {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-4">
                <ul className="space-y-2 px-2">
                    {navItems.map((item) => (
                        <li key={item.path}>
                            <NavLink
                                to={item.path}
                                className={({ isActive }) => cn(
                                    "flex items-center p-3 rounded-lg transition-all duration-200 group",
                                    isActive
                                        ? "bg-purple-100 text-purple-700"
                                        : "text-gray-600 hover:bg-gray-50 hover:text-purple-600",
                                    isCollapsed ? "justify-center" : "justify-start"
                                )}
                            >
                                <item.icon
                                    size={24}
                                    className={cn(
                                        "transition-colors",
                                        isCollapsed ? "" : "mr-3"
                                    )}
                                />
                                {!isCollapsed && (
                                    <span className="font-medium truncate">{item.name}</span>
                                )}

                                {/* Tooltip for collapsed state */}
                                {isCollapsed && (
                                    <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none whitespace-nowrap">
                                        {item.name}
                                    </div>
                                )}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="p-4 border-t border-gray-100">
                <button
                    onClick={handleLogout}
                    className={cn(
                        "flex items-center w-full p-3 rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors",
                        isCollapsed ? "justify-center" : "justify-start"
                    )}>
                    <LogOut size={24} className={isCollapsed ? "" : "mr-3"} />
                    {!isCollapsed && <span className="font-medium">Logout</span>}
                </button>
            </div>
        </div>
    );
};

export default AdminSidebar;
