import { useState } from 'react';
import SkillSelector from "../../components/SkillSelector/SillSelector";
import LanguageSelector from "../../components/LanguageSelector/LanguageSelector";
import './Registration.css';

function Registration() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        phoneNumber: "",
        education: "",
        role: "no",
        experience: "",
        about: "",
        linkedIn: "",
        github: "",
        portfolio: ""
    });

    const [selectedSkills, setSelectedSkills] = useState([]);
    const [selectedLanguages, setSelectedLanguages] = useState([]);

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
        console.log("Form Submitted:", finalData);
    };

    return (
        <div className="registration-container">
            <div className="registration-card">
                <div className="left-side">
                    <form onSubmit={handleSubmit}>
                        <input type="text" name="name" value={formData.name} placeholder="Full Name" onChange={handleChange} required />
                        <input type="email" name="email" value={formData.email} placeholder="Email Address" onChange={handleChange} required />
                        <input type="password" name="password" value={formData.password} placeholder="Password" onChange={handleChange} required />
                        <input type="password" name="confirmPassword" value={formData.confirmPassword} placeholder="Confirm Password" onChange={handleChange} required />
                        <input type="number" name='phoneNumber' value={formData.phoneNumber} placeholder='Enter your mobile number' onChange={handleChange} required />
                        <button type="submit">Register</button>
                    </form>
                    <div className='URLs'>
                        <input type='text' name='linkedIn' value={formData.linkedIn} placeholder='Enter your LinkedIn URL' onChange={handleChange} />
                        <input type='text' name='github' value={formData.github} placeholder='Enter your GitHub URL' onChange={handleChange} />
                        <input type='text' name='portfolio' value={formData.portfolio} placeholder='Enter your Portfolio URL' onChange={handleChange} />
                    </div>
                </div>

                <div className="right-side">
                    <div>
                        <label>About You</label>
                        <textarea name="about" rows="4" placeholder="Tell us a bit about yourself..." onChange={handleChange}></textarea>
                    </div>

                    <SkillSelector selectedSkills={selectedSkills} setSelectedSkills={setSelectedSkills} />

                    <div>
                        <label>Are you an Experienced Master/Teacher/Professional?</label>
                        <div className="radio-group">
                            <label>
                                <input
                                    type="radio"
                                    name="role"
                                    value="yes"
                                    checked={formData.role === "yes"}
                                    onChange={handleRoleChange}
                                /> Yes
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    name="role"
                                    value="no"
                                    checked={formData.role === "no"}
                                    onChange={handleRoleChange}
                                /> No
                            </label>
                        </div>

                        {formData.role === "yes" && (
                            <div className="conditional-fields">
                                <label>Years of Experience:</label>
                                <input type="number" name="experience" placeholder="e.g. 5" onChange={handleChange} />

                                <label style={{ marginTop: '10px' }}>Upload ID Card:</label>
                                <input type="file" accept="image/*" />
                            </div>
                        )}
                    </div>

                    <div>
                        <label>Education</label>
                        <input type="text" className="education-input" name="education" placeholder="Highest Qualification" onChange={handleChange} />
                    </div>

                    <LanguageSelector selectedLanguages={selectedLanguages} setSelectedLanguages={setSelectedLanguages} />
                </div>
            </div>
        </div>
    )
}

export default Registration;