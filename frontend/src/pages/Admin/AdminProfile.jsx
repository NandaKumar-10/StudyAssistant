import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, GraduationCap, Briefcase, Linkedin, Github, Globe } from 'lucide-react';

const API = import.meta.env.VITE_API_URL;

const AdminProfile = () => {
    const navigate = useNavigate();
    const [mentor, setMentor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API}/api/user/me`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (!res.ok) throw new Error('Failed to load profile.');
                const data = await res.json();
                setMentor(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    if (loading) return <div className="text-center py-20 text-gray-500">Loading profile…</div>;
    if (error) return <div className="text-center py-20 text-red-500">{error}</div>;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">My Profile</h1>
                <button
                    onClick={() => navigate('/mentor/edit-profile')}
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
                            <div className="w-24 h-24 bg-purple-100 rounded-full flex items-center justify-center text-purple-500">
                                <User size={48} />
                            </div>
                        </div>
                        <span className="mb-1 px-3 py-1 bg-indigo-100 text-indigo-700 text-sm font-semibold rounded-full">
                            Mentor
                        </span>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">{mentor.name}</h2>
                            {mentor.bio && (
                                <p className="text-sm text-gray-500 mt-0.5 italic">{mentor.bio}</p>
                            )}
                            <p className="text-gray-500 font-medium mt-1">
                                {mentor.experience ? `${mentor.experience} yrs experience` : 'Mentor'}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                            <div className="flex items-center text-gray-600">
                                <Mail size={18} className="mr-3 text-purple-500" />
                                <span>{mentor.email}</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                                <Phone size={18} className="mr-3 text-purple-500" />
                                <span>{mentor.phoneNumber}</span>
                            </div>
                            {mentor.education && (
                                <div className="flex items-center text-gray-600">
                                    <GraduationCap size={18} className="mr-3 text-purple-500" />
                                    <span>{mentor.education}</span>
                                </div>
                            )}
                            <div className="flex items-center text-gray-600">
                                <Briefcase size={18} className="mr-3 text-purple-500" />
                                <span>Teaching Professional</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="md:col-span-2 space-y-6">
                    {mentor.about && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">About Me</h3>
                            <p className="text-gray-600 leading-relaxed">{mentor.about}</p>
                        </div>
                    )}


                </div>

                {/* Right Column */}
                <div className="space-y-6">
                    {mentor.skills?.length > 0 && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Subjects Taught</h3>
                            <div className="flex flex-wrap gap-2">
                                {mentor.skills.map((subject, i) => (
                                    <span key={i} className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm font-medium">{subject}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    {mentor.languages?.length > 0 && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Languages</h3>
                            <div className="flex flex-wrap gap-2">
                                {mentor.languages.map((lang, i) => (
                                    <span key={i} className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-medium">{lang}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    {(mentor.linkedIn || mentor.github || mentor.portfolio) && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Social & Portfolio</h3>
                            <div className="space-y-3">
                                {mentor.linkedIn && (
                                    <a href={mentor.linkedIn} target="_blank" rel="noreferrer" className="flex items-center text-blue-600 hover:underline">
                                        <Linkedin size={20} className="mr-3" /> LinkedIn Profile
                                    </a>
                                )}
                                {mentor.github && (
                                    <a href={mentor.github} target="_blank" rel="noreferrer" className="flex items-center text-gray-800 hover:underline">
                                        <Github size={20} className="mr-3" /> GitHub Profile
                                    </a>
                                )}
                                {mentor.portfolio && (
                                    <a href={mentor.portfolio} target="_blank" rel="noreferrer" className="flex items-center text-purple-600 hover:underline">
                                        <Globe size={20} className="mr-3" /> Portfolio Website
                                    </a>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminProfile;
