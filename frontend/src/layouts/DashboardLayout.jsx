import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '@/components/Dashboard/Sidebar';
import ChatBot from '@/components/shared/ChatBot';

const DashboardLayout = () => {
    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
                    <Outlet />
                </main>
            </div>
            <ChatBot />
        </div>
    );
};

export default DashboardLayout;
