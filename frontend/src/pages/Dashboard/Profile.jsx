import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Briefcase, GraduationCap, Linkedin, Github, Globe } from 'lucide-react';

const API = import.meta.env.VITE_API_URL;

const Profile = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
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
                setUser(data);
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
                            {user.bio && (
                                <p className="text-sm text-gray-500 mt-0.5 italic">{user.bio}</p>
                            )}
                            <p className="text-gray-500 font-medium mt-1">
                                {user.role === 'mentor' && user.experience ? `${user.experience} yrs experience` : user.role === 'mentor' ? 'Mentor' : 'Student'}
                            </p>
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
                            {user.education && (
                                <div className="flex items-center text-gray-600">
                                    <GraduationCap size={18} className="mr-3 text-purple-500" />
                                    <span>{user.education}</span>
                                </div>
                            )}
                            <div className="flex items-center text-gray-600">
                                <Briefcase size={18} className="mr-3 text-purple-500" />
                                <span>{user.role === 'mentor' ? 'Mentor' : 'Student'}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Column — richer content */}
                <div className="md:col-span-2 space-y-6">
                    {user.about && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">About Me</h3>
                            <p className="text-gray-600 leading-relaxed">{user.about}</p>
                        </div>
                    )}

                    {user.topicsToTeach?.length > 0 && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">🎓 What I Teach</h3>
                            <div className="flex flex-wrap gap-2">
                                {user.topicsToTeach.map((t, i) => (
                                    <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium">{t}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    {user.topicsToLearn?.length > 0 && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">📖 What I Want to Learn</h3>
                            <div className="flex flex-wrap gap-2">
                                {user.topicsToLearn.map((t, i) => (
                                    <span key={i} className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-medium">{t}</span>
                                ))}
                            </div>
                        </div>
                    )}


                </div>

                {/* Right Column — compact chip lists */}
                <div className="space-y-6">
                    {user.skills?.length > 0 && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Skills</h3>
                            <div className="flex flex-wrap gap-2">
                                {user.skills.map((skill, i) => (
                                    <span key={i} className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm font-medium">{skill}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    {user.languages?.length > 0 && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Languages</h3>
                            <div className="flex flex-wrap gap-2">
                                {user.languages.map((lang, i) => (
                                    <span key={i} className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-medium">{lang}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    {(user.linkedIn || user.github || user.portfolio) && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Social &amp; Portfolio</h3>
                            <div className="space-y-3">
                                {user.linkedIn && (
                                    <a href={user.linkedIn} target="_blank" rel="noreferrer" className="flex items-center text-blue-600 hover:underline">
                                        <Linkedin size={20} className="mr-3" /> LinkedIn Profile
                                    </a>
                                )}
                                {user.github && (
                                    <a href={user.github} target="_blank" rel="noreferrer" className="flex items-center text-gray-800 hover:underline">
                                        <Github size={20} className="mr-3" /> GitHub Profile
                                    </a>
                                )}
                                {user.portfolio && (
                                    <a href={user.portfolio} target="_blank" rel="noreferrer" className="flex items-center text-purple-600 hover:underline">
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

export default Profile;
