import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Registration.css";

const API = import.meta.env.VITE_API_URL;

function Registration() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phoneNumber: "",
        password: "",
        confirmPassword: "",
        role: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (error) setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.role) {
            setError("Please select whether you are a Student or a Mentor.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const res = await fetch(`${API}/api/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    phoneNumber: formData.phoneNumber,
                    password: formData.password,
                    role: formData.role,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.message || "Registration failed.");
                return;
            }

            // Store token & user
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            // Save info for setup step
            sessionStorage.setItem(
                "reg_data",
                JSON.stringify({
                    userId: data.user.id,
                    name: data.user.name,
                    email: data.user.email,
                    role: data.user.role,
                })
            );

            navigate("/setup");

        } catch (err) {
            setError("Could not connect to the server. Is the backend running?");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="reg-page">
            <div className="reg-card">

                <div className="reg-left">
                    <div className="reg-brand">
                        <div className="reg-brand-icon">✦</div>
                        <h2>StudyAssistant</h2>
                    </div>
                    <h1>Start your<br />learning journey.</h1>
                    <p>Join thousands of students and mentors already on the platform.</p>
                    <div className="reg-stats">
                        <div><span>12k+</span><small>Students</small></div>
                        <div><span>800+</span><small>Mentors</small></div>
                        <div><span>95%</span><small>Satisfaction</small></div>
                    </div>
                    <p className="reg-login-hint">
                        Already have an account?{" "}
                        <a href="/login">Sign in →</a>
                    </p>
                </div>

                <div className="reg-right">
                    <div className="reg-form-header">
                        <h2>Create your account</h2>
                        <p>Takes less than a minute — fill in the basics.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="reg-form">

                        <div className="reg-field">
                            <label>Full Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                placeholder="Jane Doe"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="reg-field">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                placeholder="jane@example.com"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="reg-field">
                            <label>Phone Number</label>
                            <input
                                type="tel"
                                name="phoneNumber"
                                value={formData.phoneNumber}
                                placeholder="+91 98765 43210"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="reg-row">
                            <div className="reg-field">
                                <label>Password</label>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    placeholder="Min. 8 characters"
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="reg-field">
                                <label>Confirm Password</label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    placeholder="Repeat password"
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="reg-field">
                            <label>I am joining as…</label>
                            <div className="role-cards">
                                <button
                                    type="button"
                                    className={`role-card ${formData.role === "student" ? "role-card--active" : ""}`}
                                    onClick={() =>
                                        setFormData((prev) => ({ ...prev, role: "student" }))
                                    }
                                >
                                    <span className="role-card-icon">🎓</span>
                                    <span className="role-card-title">Student</span>
                                    <span className="role-card-sub">I want to learn</span>
                                </button>

                                <button
                                    type="button"
                                    className={`role-card ${formData.role === "mentor" ? "role-card--active" : ""}`}
                                    onClick={() =>
                                        setFormData((prev) => ({ ...prev, role: "mentor" }))
                                    }
                                >
                                    <span className="role-card-icon">👨‍🏫</span>
                                    <span className="role-card-title">Mentor</span>
                                    <span className="role-card-sub">I want to teach</span>
                                </button>
                            </div>
                        </div>

                        {error && <p className="reg-error">{error}</p>}

                        <button type="submit" className="reg-submit" disabled={loading}>
                            {loading ? "Creating account…" : "Create Account →"}
                        </button>

                    </form>
                </div>
            </div>
        </div>
    );
}

export default Registration;