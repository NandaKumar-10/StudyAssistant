import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SkillSelector from '../../components/SkillSelector/SillSelector';
import LanguageSelector from '../../components/LanguageSelector/LanguageSelector';
import './ProfileSetup.css';

const API = import.meta.env.VITE_API_URL;

function ProfileSetup() {
    const navigate = useNavigate();

    const regData = (() => {
        try { return JSON.parse(sessionStorage.getItem('reg_data') || '{}'); }
        catch { return {}; }
    })();

    const role = regData.role || 'student';
    const ismentor = role === 'mentor';
    const destination = ismentor ? '/admin' : '/dashboard';

    const [form, setForm] = useState({
        about: '',
        education: '',
        experience: '',
        linkedIn: '',
        github: '',
        portfolio: '',
    });
    const [selectedSkills, setSelectedSkills] = useState([]);
    const [selectedLanguages, setSelectedLanguages] = useState([]);
    const [idCard, setIdCard] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = {
                userId: regData.userId,
                role,
                about: form.about,
                skills: selectedSkills,
                education: form.education,
                languages: selectedLanguages,
                linkedIn: form.linkedIn,
                github: form.github,
                portfolio: form.portfolio,
                ...(ismentor && { experience: Number(form.experience), idCardUrl: '' }),
            };

            const res = await fetch(`${API}/api/auth/setup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.message || 'Profile setup failed.');
                return;
            }

            sessionStorage.removeItem('reg_data');
            navigate(destination);
        } catch (err) {
            setError('Network error. Is the server running?');
        } finally {
            setLoading(false);
        }
    };

    const handleSkip = () => {
        sessionStorage.removeItem('reg_data');
        navigate(destination);
    };

    return (
        <div className="setup-page">
            <div className="setup-card">

                {/* ── Header ── */}
                <div className="setup-header">
                    <div className="setup-step-badge">Step 2 of 2</div>
                    <h1>Complete your profile</h1>
                    <p>
                        Help others know you better. You can always update this from your profile settings.
                    </p>
                    <div className="setup-role-pill">
                        {ismentor ? '👨‍🏫 Setting up as a Mentor' : '🎓 Setting up as a Student'}
                    </div>
                </div>

                {/* ── Progress bar ── */}
                <div className="setup-progress">
                    <div className="setup-progress-track">
                        <div className="setup-progress-fill" style={{ width: '100%' }} />
                    </div>
                </div>

                {/* ── Form ── */}
                <form onSubmit={handleSubmit} className="setup-form">

                    {/* About */}
                    <div className="setup-section">
                        <h3>About You</h3>
                        <textarea
                            name="about"
                            rows={3}
                            placeholder={
                                ismentor
                                    ? 'Tell students about your experience and teaching style…'
                                    : 'Tell mentors what you want to learn and your goals…'
                            }
                            value={form.about}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Skills / Subjects */}
                    <div className="setup-section">
                        <h3>{ismentor ? 'Subjects You Teach' : 'Skills & Interests'}</h3>
                        <SkillSelector
                            selectedSkills={selectedSkills}
                            setSelectedSkills={setSelectedSkills}
                        />
                    </div>

                    {/* Education / Qualification */}
                    <div className="setup-section">
                        <h3>{ismentor ? 'Highest Qualification' : 'Education'}</h3>
                        <input
                            type="text"
                            name="education"
                            value={form.education}
                            placeholder={ismentor ? 'e.g. Ph.D. in Computer Science' : 'e.g. B.Tech in IT (3rd year)'}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Mentor-only: experience + ID */}
                    {ismentor && (
                        <div className="setup-section setup-row">
                            <div>
                                <h3>Years of Experience</h3>
                                <input
                                    type="number"
                                    name="experience"
                                    value={form.experience}
                                    placeholder="e.g. 5"
                                    min="0"
                                    onChange={handleChange}
                                />
                            </div>
                            <div>
                                <h3>Upload ID / Certificate <span className="setup-optional">(optional)</span></h3>
                                <label className="setup-file-label">
                                    <input
                                        type="file"
                                        accept="image/*,.pdf"
                                        onChange={e => setIdCard(e.target.files[0])}
                                        hidden
                                    />
                                    <span className="setup-file-btn">
                                        {idCard ? `✓ ${idCard.name}` : '📎 Choose file'}
                                    </span>
                                </label>
                            </div>
                        </div>
                    )}

                    {/* Languages */}
                    <div className="setup-section">
                        <h3>Languages</h3>
                        <LanguageSelector
                            selectedLanguages={selectedLanguages}
                            setSelectedLanguages={setSelectedLanguages}
                        />
                    </div>

                    {/* Social Links */}
                    <div className="setup-section">
                        <h3>Social & Portfolio Links <span className="setup-optional">(optional)</span></h3>
                        <div className="setup-links">
                            <div className="setup-link-field">
                                <span>🔗</span>
                                <input type="url" name="linkedIn" placeholder="LinkedIn URL" value={form.linkedIn} onChange={handleChange} />
                            </div>
                            <div className="setup-link-field">
                                <span>🐙</span>
                                <input type="url" name="github" placeholder="GitHub URL" value={form.github} onChange={handleChange} />
                            </div>
                            <div className="setup-link-field">
                                <span>🌐</span>
                                <input type="url" name="portfolio" placeholder="Portfolio / Website URL" value={form.portfolio} onChange={handleChange} />
                            </div>
                        </div>
                    </div>

                    {error && <p style={{ color: 'red', marginTop: '8px' }}>{error}</p>}

                    {/* Actions */}
                    <div className="setup-actions">
                        <button type="submit" className="setup-btn-primary" disabled={loading}>
                            {loading ? 'Saving…' : 'Complete Setup →'}
                        </button>
                        <button type="button" className="setup-btn-skip" onClick={handleSkip}>
                            Skip for now — I'll do this later
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ProfileSetup;
