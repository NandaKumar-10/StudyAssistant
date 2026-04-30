import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SkillSelector from '../../components/SkillSelector/SillSelector';
import LanguageSelector from '../../components/LanguageSelector/LanguageSelector';
import { Save, X } from 'lucide-react';

const API = import.meta.env.VITE_API_URL;

const AdminEditProfile = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phoneNumber: '',
        education: '',
        experience: '',
        about: '',
        linkedIn: '',
        github: '',
        portfolio: '',
        bio: '',
    });
    const [selectedSubjects, setSelectedSubjects] = useState([]);
    const [selectedLanguages, setSelectedLanguages] = useState([]);

    // Fetch current mentor profile on mount
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API}/api/user/me`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (!res.ok) throw new Error('Failed to fetch profile.');
                const data = await res.json();
                setFormData({
                    name: data.name || '',
                    email: data.email || '',
                    phoneNumber: data.phoneNumber || '',
                    education: data.education || '',
                    experience: data.experience?.toString() || '',
                    about: data.about || '',
                    linkedIn: data.linkedIn || '',
                    github: data.github || '',
                    portfolio: data.portfolio || '',
                    bio: data.bio || '',
                });
                setSelectedSubjects(data.skills || []);
                setSelectedLanguages(data.languages || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        setSuccess('');
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/api/user/me`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    ...formData,
                    experience: Number(formData.experience),
                    skills: selectedSubjects,
                    languages: selectedLanguages,
                }),
            });
            if (!res.ok) throw new Error('Failed to save changes.');
            setSuccess('Profile updated successfully!');
            setTimeout(() => navigate('/mentor/profile'), 1000);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="text-center py-20 text-gray-500">Loading…</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Edit Profile</h1>
                <button onClick={() => navigate('/mentor/profile')}
                    className="p-2 hover:bg-gray-200 rounded-full text-gray-600 transition-colors">
                    <X size={24} />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8 space-y-6">

                {/* Personal Info */}
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Personal Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Full Name</label>
                            <input type="text" name="name" value={formData.name} onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all" required />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Email Address</label>
                            <input type="email" name="email" value={formData.email}
                                className="w-full p-2 border border-gray-200 bg-gray-50 rounded-lg outline-none text-gray-500 cursor-not-allowed" readOnly />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Phone Number</label>
                            <input type="text" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all" required />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Education / Qualification</label>
                            <input type="text" name="education" value={formData.education} onChange={handleChange}
                                placeholder="e.g. Ph.D. in Computer Science"
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all" />
                        </div>
                        <div className="md:col-span-2 space-y-2">
                            <label className="text-sm font-medium text-gray-700">Short Bio <span className="text-gray-400 font-normal">(shows on Connect card)</span></label>
                            <input type="text" name="bio" value={formData.bio} onChange={handleChange}
                                placeholder="e.g. 10 yrs exp · DSA &amp; Cloud Mentor"
                                maxLength={80}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all" />
                        </div>
                    </div>
                </div>

                {/* Professional Details */}
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Professional Details</h3>
                    <div className="space-y-4">
                        <div className="space-y-2 md:w-1/2">
                            <label className="text-sm font-medium text-gray-700">Years of Teaching Experience</label>
                            <input type="number" name="experience" value={formData.experience} onChange={handleChange} min="0"
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">About You</label>
                            <textarea name="about" rows="4" value={formData.about} onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none"
                                placeholder="Tell students about your teaching style and experience…" />
                        </div>
                    </div>
                </div>

                {/* Social Links */}
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Social Links</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">LinkedIn URL</label>
                            <input type="text" name="linkedIn" value={formData.linkedIn} onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">GitHub URL</label>
                            <input type="text" name="github" value={formData.github} onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Portfolio URL</label>
                            <input type="text" name="portfolio" value={formData.portfolio} onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none" />
                        </div>
                    </div>
                </div>

                {/* Subjects & Languages */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <SkillSelector selectedSkills={selectedSubjects} setSelectedSkills={setSelectedSubjects} />
                        <p className="text-xs text-gray-400 mt-1">Select subjects you teach</p>
                    </div>
                    <div>
                        <LanguageSelector selectedLanguages={selectedLanguages} setSelectedLanguages={setSelectedLanguages} />
                    </div>
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}
                {success && <p className="text-green-600 text-sm">{success}</p>}

                {/* Action Buttons */}
                <div className="flex justify-end gap-4 pt-6 border-t border-gray-100">
                    <button type="button" onClick={() => navigate('/mentor/profile')}
                        className="px-6 py-2 rounded-lg text-gray-600 hover:bg-gray-100 font-medium transition-colors">
                        Cancel
                    </button>
                    <button type="submit" disabled={saving}
                        className="flex items-center px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium shadow-sm transition-colors">
                        <Save size={20} className="mr-2" />
                        {saving ? 'Saving…' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AdminEditProfile;
