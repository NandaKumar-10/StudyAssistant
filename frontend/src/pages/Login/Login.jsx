import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const API = import.meta.env.VITE_API_URL;

function Login() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (error) setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch(`${API}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.message || "Login failed.");
                return;
            }

            // Store token
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            // Navigate based on role
            if (data.user.role === "admin") {
                navigate("/admin");
            } else if (data.user.role === "mentor") {
                navigate("/mentor");
            } else {
                navigate("/dashboard");
            }

        } catch (err) {
            setError("Could not connect to the server. Is the backend running?");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">

                <div className="login-left">
                    <div className="login-brand">
                        <div className="login-brand-icon">✦</div>
                        <h2>StudyAssistant</h2>
                    </div>
                    <h1>Welcome<br />back.</h1>
                    <p>Sign in to pick up right where you left off.</p>

                    <div className="login-stats">
                        <div><span>AI</span><small>Powered</small></div>
                        <div><span>1:1</span><small>Mentorship</small></div>
                    </div>

                    <p className="login-register-hint">
                        New to StudyAssistant?{" "}
                        <a href="/register">Create an account →</a>
                    </p>
                </div>

                <div className="login-right">
                    <div className="login-form-header">
                        <h2>Sign in to your account</h2>
                        <p>Enter your email and password to continue.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="login-form">

                        <div className="login-field">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                placeholder="jane@example.com"
                                onChange={handleChange}
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="login-field">
                            <label>Password</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                placeholder="Enter your password"
                                onChange={handleChange}
                                required
                                disabled={loading}
                            />
                        </div>

                        {error && <p className="login-error">{error}</p>}

                        <button type="submit" className="login-submit" disabled={loading}>
                            {loading ? "Signing in…" : "Sign In →"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Login;