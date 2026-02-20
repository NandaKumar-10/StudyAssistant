import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Briefcase } from 'lucide-react';

const AdminProfile = () => {
    const navigate = useNavigate();

    // Mock admin data
    const admin = {
        name: "Admin Superuser",
        email: "admin@example.com",
        phoneNumber: "9876543210",
        role: "System Administrator",
        about: "Managing the platform's core infrastructure and user data. Ensuring seamless experience for all learners.",
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">Admin Profile</h1>
                <button
                    onClick={() => navigate('/admin/edit-profile')}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg transition-colors font-medium shadow-sm"
                >
                    Edit Profile
                </button>
            </div>

            {/* Main Info Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="h-32 bg-gradient-to-r from-purple-500 to-indigo-600"></div>
                <div className="px-8 pb-8">
                    <div className="relative flex justify-between items-end -mt-12 mb-6">
                        <div className="bg-white p-1 rounded-full shadow-md">
                            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center text-gray-500">
                                <User size={48} />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">{admin.name}</h2>
                            <p className="text-gray-500 font-medium">{admin.role}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                            <div className="flex items-center text-gray-600">
                                <Mail size={18} className="mr-3 text-purple-500" />
                                <span>{admin.email}</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                                <Phone size={18} className="mr-3 text-purple-500" />
                                <span>{admin.phoneNumber}</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                                <Briefcase size={18} className="mr-3 text-purple-500" />
                                <span>{admin.role}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1">
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">About Admin</h3>
                        <p className="text-gray-600 leading-relaxed">{admin.about}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminProfile;
