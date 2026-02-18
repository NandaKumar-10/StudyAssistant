import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SkillSelector from '../../components/SkillSelector/SillSelector'; // Fixed typo in import if it exists, but file name was SillSelector
import LanguageSelector from '../../components/LanguageSelector/LanguageSelector';
import { Save, X } from 'lucide-react';

const EditProfile = () => {
    const navigate = useNavigate();

    // Mock initial data - In a real app, fetch this or use context
    const [formData, setFormData] = useState({
        name: "John Doe",
        email: "john.doe@example.com",
        phoneNumber: "1234567890",
        role: "yes",
        experience: "5",
        about: "Passionate full-stack developer with a love for clean code and modern technologies. Always eager to learn new things and solve complex problems.",
        linkedIn: "https://linkedin.com/in/johndoe",
        github: "https://github.com/johndoe",
        portfolio: "https://johndoe.dev",
        education: "Bachelor of Science in Computer Science"
    });

    const [selectedSkills, setSelectedSkills] = useState(["React.js", "Node.js", "Full Stack", "Cloud"]);
    const [selectedLanguages, setSelectedLanguages] = useState(["English", "Spanish"]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleRoleChange = (e) => {
        setFormData({ ...formData, role: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const finalData = {
            ...formData,
            skills: selectedSkills,
            languages: selectedLanguages
        };
        console.log("Updated Profile Data:", finalData);
        // Simulate API call
        alert("Profile updated successfully! (Check console for data)");
        navigate('/dashboard/profile');
    };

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

                {/* Personal Info Section */}
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Personal Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Full Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Phone Number</label>
                            <input
                                type="text"
                                name="phoneNumber"
                                value={formData.phoneNumber}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Highest Qualification</label>
                            <input
                                type="text"
                                name="education"
                                value={formData.education}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                            />
                        </div>
                    </div>
                </div>

                {/* Professional Info Section */}
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Professional Details</h3>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Are you an Experienced Professional?</label>
                            <div className="flex gap-6 mt-1">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="role"
                                        value="yes"
                                        checked={formData.role === "yes"}
                                        onChange={handleRoleChange}
                                        className="text-purple-600 focus:ring-purple-500"
                                    />
                                    <span>Yes</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="role"
                                        value="no"
                                        checked={formData.role === "no"}
                                        onChange={handleRoleChange}
                                        className="text-purple-600 focus:ring-purple-500"
                                    />
                                    <span>No</span>
                                </label>
                            </div>
                        </div>

                        {formData.role === "yes" && (
                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                                <label className="text-sm font-medium text-gray-700">Years of Experience</label>
                                <input
                                    type="number"
                                    name="experience"
                                    value={formData.experience}
                                    onChange={handleChange}
                                    className="w-full md:w-1/2 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                                />
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">About You</label>
                            <textarea
                                name="about"
                                rows="4"
                                value={formData.about}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none"
                            ></textarea>
                        </div>
                    </div>
                </div>

                {/* Social Links Section */}
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Social Links</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">LinkedIn URL</label>
                            <input
                                type="text"
                                name="linkedIn"
                                value={formData.linkedIn}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">GitHub URL</label>
                            <input
                                type="text"
                                name="github"
                                value={formData.github}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Portfolio URL</label>
                            <input
                                type="text"
                                name="portfolio"
                                value={formData.portfolio}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                            />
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

                {/* Action Buttons */}
                <div className="flex justify-end gap-4 pt-6 border-t border-gray-100">
                    <button
                        type="button"
                        onClick={() => navigate('/dashboard/profile')}
                        className="px-6 py-2 rounded-lg text-gray-600 hover:bg-gray-100 font-medium transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="flex items-center px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium shadow-sm transition-colors"
                    >
                        <Save size={20} className="mr-2" />
                        Save Changes
                    </button>
                </div>

            </form>
        </div>
    );
};

export default EditProfile;
