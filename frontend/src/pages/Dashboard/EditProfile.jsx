import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SkillSelector from '../../components/SkillSelector/SillSelector';
import LanguageSelector from '../../components/LanguageSelector/LanguageSelector';
import { Save, X } from 'lucide-react';

// ── Reusable tag-chip input ──────────────────────────────────────────────────
const TagInput = ({ label, tags, setTags, placeholder }) => {
    const [input, setInput] = useState('');
    const add = (val) => {
        const trimmed = val.trim();
        if (trimmed && !tags.includes(trimmed)) setTags([...tags, trimmed]);
        setInput('');
    };
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(input); }
        if (e.key === 'Backspace' && !input) setTags(tags.slice(0, -1));
    };
    const remove = (t) => setTags(tags.filter(x => x !== t));
    return (
        <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">{label}</label>
            <div className="flex flex-wrap gap-2 p-2 border border-gray-300 rounded-lg bg-white min-h-[44px] focus-within:ring-2 focus-within:ring-purple-500">
                {tags.map(t => (
                    <span key={t} className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 rounded-full px-3 py-0.5 text-sm font-medium">
                        {t}
                        <button type="button" onClick={() => remove(t)} className="text-indigo-400 hover:text-indigo-700 font-bold leading-none">×</button>
                    </span>
                ))}
                <input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onBlur={() => add(input)}
                    placeholder={tags.length === 0 ? placeholder : 'Add more…'}
                    className="flex-grow min-w-[120px] border-none outline-none text-sm bg-transparent"
                />
            </div>
            <p className="text-xs text-gray-400">Press Enter or comma to add a tag</p>
        </div>
    );
};

const API = import.meta.env.VITE_API_URL;

const EditProfile = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phoneNumber: '',
        about: '',
        education: '',
        linkedIn: '',
        github: '',
        portfolio: '',
        role: '',
        bio: '',
    });
    const [selectedSkills, setSelectedSkills] = useState([]);
    const [selectedLanguages, setSelectedLanguages] = useState([]);
    const [topicsToTeach, setTopicsToTeach] = useState([]);
    const [topicsToLearn, setTopicsToLearn] = useState([]);

    // Fetch current profile on mount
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
                    about: data.about || '',
                    education: data.education || '',
                    linkedIn: data.linkedIn || '',
                    github: data.github || '',
                    portfolio: data.portfolio || '',
                    role: data.role || '',
                    bio: data.bio || '',
                });
                setSelectedSkills(data.skills || []);
                setSelectedLanguages(data.languages || []);
                setTopicsToTeach(data.topicsToTeach || []);
                setTopicsToLearn(data.topicsToLearn || []);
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
                    skills: selectedSkills,
                    languages: selectedLanguages,
                    topicsToTeach,
                    topicsToLearn,
                }),
            });
            if (!res.ok) throw new Error('Failed to save changes.');
            setSuccess('Profile updated successfully!');
            setTimeout(() => navigate('/dashboard/profile'), 1000);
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
                <button
                    onClick={() => navigate('/dashboard/profile')}
                    className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors"
                >
                    <X size={24} />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-6">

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
                                placeholder="e.g. B.Tech in CS (3rd year)"
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all" />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-medium text-gray-700">Short Bio <span className="text-gray-400 font-normal">(shows on Connect card)</span></label>
                            <input type="text" name="bio" value={formData.bio} onChange={handleChange}
                                placeholder="e.g. 2nd Year · Web Dev Enthusiast"
                                maxLength={80}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all" />
                        </div>
                    </div>
                </div>

                {/* About */}
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">About You</h3>
                    <textarea name="about" rows="4" value={formData.about} onChange={handleChange}
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none"
                        placeholder="Tell mentors what you want to learn and your goals…" />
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

                {/* Skills & Languages */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <SkillSelector selectedSkills={selectedSkills} setSelectedSkills={setSelectedSkills} />
                    </div>
                    <div>
                        <LanguageSelector selectedLanguages={selectedLanguages} setSelectedLanguages={setSelectedLanguages} />
                    </div>
                </div>

                {/* Topics */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <TagInput
                        label="What do you like to teach?"
                        tags={topicsToTeach}
                        setTags={setTopicsToTeach}
                        placeholder="e.g. Python, Algebra…"
                    />
                    {formData.role !== 'mentor' && (
                        <TagInput
                            label="What do you want to learn?"
                            tags={topicsToLearn}
                            setTags={setTopicsToLearn}
                            placeholder="e.g. Machine Learning, Calculus…"
                        />
                    )}
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}
                {success && <p className="text-green-600 text-sm">{success}</p>}

                {/* Actions */}
                <div className="flex justify-end gap-4 pt-6 border-t border-gray-100">
                    <button type="button" onClick={() => navigate('/dashboard/profile')}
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

export default EditProfile;
