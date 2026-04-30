import React from 'react';
import { Outlet } from 'react-router-dom';
import SuperAdminSidebar from '@/components/SuperAdmin/SuperAdminSidebar';

const SuperAdminLayout = () => {
    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            <SuperAdminSidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default SuperAdminLayout;
