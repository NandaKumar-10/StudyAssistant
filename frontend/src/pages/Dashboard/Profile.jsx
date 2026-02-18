import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Briefcase, GraduationCap, Linkedin, Github, Globe, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';

const Profile = () => {
    const navigate = useNavigate();

    // Mock user data - In a real app, this would come from a context or API
    const user = {
        name: "John Doe",
        email: "john.doe@example.com",
        phoneNumber: "1234567890",
        role: "yes", // "yes" or "no" for experienced
        experience: "5",
        about: "Passionate full-stack developer with a love for clean code and modern technologies. Always eager to learn new things and solve complex problems.",
        linkedIn: "https://linkedin.com/in/johndoe",
        github: "https://github.com/johndoe",
        portfolio: "https://johndoe.dev",
        education: "Bachelor of Science in Computer Science",
        skills: ["React.js", "Node.js", "Full Stack", "Cloud"],
        languages: ["English", "Spanish"]
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">My Profile</h1>
                <button
                    onClick={() => navigate('/dashboard/edit-profile')}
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
                            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center text-gray-400">
                                <User size={48} />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
                            <p className="text-gray-500 font-medium">{user.role === 'yes' ? `Experienced Professional (${user.experience} years)` : 'Student / Learner'}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                            <div className="flex items-center text-gray-600">
                                <Mail size={18} className="mr-3 text-purple-500" />
                                <span>{user.email}</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                                <Phone size={18} className="mr-3 text-purple-500" />
                                <span>{user.phoneNumber}</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                                <GraduationCap size={18} className="mr-3 text-purple-500" />
                                <span>{user.education}</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                                <Briefcase size={18} className="mr-3 text-purple-500" />
                                <span>{user.role === 'yes' ? 'Professional' : 'Fresher'}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Column - About & Links */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">About Me</h3>
                        <p className="text-gray-600 leading-relaxed">{user.about}</p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Social & Portfolio</h3>
                        <div className="space-y-3">
                            {user.linkedIn && (
                                <a href={user.linkedIn} target="_blank" rel="noreferrer" className="flex items-center text-blue-600 hover:underline">
                                    <Linkedin size={20} className="mr-3" />
                                    LinkedIn Profile
                                </a>
                            )}
                            {user.github && (
                                <a href={user.github} target="_blank" rel="noreferrer" className="flex items-center text-gray-800 hover:underline">
                                    <Github size={20} className="mr-3" />
                                    GitHub Profile
                                </a>
                            )}
                            {user.portfolio && (
                                <a href={user.portfolio} target="_blank" rel="noreferrer" className="flex items-center text-purple-600 hover:underline">
                                    <Globe size={20} className="mr-3" />
                                    Portfolio Website
                                </a>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column - Skills & Languages */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Skills</h3>
                        <div className="flex flex-wrap gap-2">
                            {user.skills.map((skill, index) => (
                                <span key={index} className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm font-medium">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Languages</h3>
                        <div className="flex flex-wrap gap-2">
                            {user.languages.map((lang, index) => (
                                <span key={index} className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-medium">
                                    {lang}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
