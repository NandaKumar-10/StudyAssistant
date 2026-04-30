import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SkillSelector from '../../components/SkillSelector/SillSelector';
import LanguageSelector from '../../components/LanguageSelector/LanguageSelector';
import './ProfileSetup.css';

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
        <div className="setup-section">
            <h3>{label}</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '8px', background: '#fff', minHeight: '44px' }}>
                {tags.map(t => (
                    <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#ede9fe', color: '#5b21b6', borderRadius: '999px', padding: '2px 10px', fontSize: '13px', fontWeight: 500 }}>
                        {t}
                        <button type="button" onClick={() => remove(t)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#7c3aed', fontWeight: 700, lineHeight: 1 }}>×</button>
                    </span>
                ))}
                <input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onBlur={() => add(input)}
                    placeholder={tags.length === 0 ? placeholder : 'Add more…'}
                    style={{ border: 'none', outline: 'none', flexGrow: 1, minWidth: '120px', fontSize: '14px', background: 'transparent' }}
                />
            </div>
            <p style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px' }}>Press Enter or comma to add a tag</p>
        </div>
    );
};

const API = import.meta.env.VITE_API_URL;

function ProfileSetup() {
    const navigate = useNavigate();

    const regData = (() => {
        try { return JSON.parse(sessionStorage.getItem('reg_data') || '{}'); }
        catch { return {}; }
    })();

    const role = regData.role || 'student';
    const ismentor = role === 'mentor';
    const destination = ismentor ? '/mentor' : '/dashboard';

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
    const [topicsToTeach, setTopicsToTeach] = useState([]);
    const [topicsToLearn, setTopicsToLearn] = useState([]);
    const [bio, setBio] = useState('');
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
                topicsToTeach,
                ...(ismentor
                    ? { experience: Number(form.experience), idCardUrl: '' }
                    : { topicsToLearn }
                ),
                bio,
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

                    {/* Topics to Teach */}
                    <TagInput
                        label="What do you like to teach?"
                        tags={topicsToTeach}
                        setTags={setTopicsToTeach}
                        placeholder="e.g. Python, Algebra, Essay Writing…"
                    />

                    {/* Topics to Learn — students only */}
                    {!ismentor && (
                        <TagInput
                            label="What do you want to learn?"
                            tags={topicsToLearn}
                            setTags={setTopicsToLearn}
                            placeholder="e.g. Machine Learning, Calculus…"
                        />
                    )}

                    {/* Bio — short tagline */}
                    <div className="setup-section">
                        <h3>Short Bio</h3>
                        <input
                            type="text"
                            value={bio}
                            onChange={e => setBio(e.target.value)}
                            placeholder={ismentor ? 'e.g. 5 yrs exp · Full Stack & ML Expert' : 'e.g. 2nd Year · Aspiring Data Scientist'}
                            maxLength={80}
                            style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px' }}
                        />
                        <p style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px' }}>One-liner that shows on your Connect card  (max 80 chars)</p>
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
