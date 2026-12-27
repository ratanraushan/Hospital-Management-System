
import { useState } from "react";
import "./Login.css";

const API_BASE_URL = import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV
        ? "http://localhost:8080"
        : "https://hospital-management-system-production-e9d93f53.up.railway.app");

const API = `${API_BASE_URL}/api/auth`;

function AdminRegistration({ onBackToLogin }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        username: "",
        password: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        setErrorMessage("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setErrorMessage("");
        setSuccessMessage("");

        if (
            !formData.name.trim() ||
            !formData.email.trim() ||
            !formData.username.trim() ||
            !formData.password ||
            !formData.confirmPassword
        ) {
            setErrorMessage("Please complete all fields.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            setErrorMessage("Enter a valid email address.");
            return;
        }

        if (formData.username.trim().length < 4) {
            setErrorMessage("Username must contain at least 4 characters.");
            return;
        }

        if (formData.password.length < 8) {
            setErrorMessage("Password must contain at least 8 characters.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setErrorMessage("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${API}/admin/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    username: formData.username.trim(),
                    password: formData.password,
                    confirmPassword: formData.confirmPassword
                })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                setErrorMessage(
                    data.message || "Admin registration failed."
                );
                return;
            }

            setSuccessMessage(
                data.message ||
                "Registration submitted successfully. Your account is awaiting Super Admin approval."
            );

            setFormData({
                name: "",
                email: "",
                username: "",
                password: "",
                confirmPassword: ""
            });

        } catch (error) {
            console.error("Admin registration error:", error);

            setErrorMessage(
                "Unable to connect to the MEDCARE server. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="med-login-page">

            <section className="med-login-showcase">
                <div className="med-login-brand">
                    <span className="med-brand-mark">✚</span>
                    <span>MED<span>CARE</span></span>
                </div>

                <div className="med-showcase-content">
                    <div className="med-eyebrow">
                        <span className="med-eyebrow-dot" />
                        ADMINISTRATION ACCESS
                    </div>

                    <h1>
                        Manage care.<br />
                        <em>Lead securely.</em>
                    </h1>

                    <p>
                        Request administrative access to the MEDCARE
                        Hospital Management System.
                    </p>

                    <div className="med-showcase-points">
                        <div>
                            <span className="med-point-icon">✓</span>
                            <span>Secure administrative access</span>
                        </div>

                        <div>
                            <span className="med-point-icon">✓</span>
                            <span>Super Admin approval required</span>
                        </div>

                        <div>
                            <span className="med-point-icon">✓</span>
                            <span>Additional authenticator security</span>
                        </div>
                    </div>
                </div>

                <div className="med-showcase-footer">
                    <span>MEDCARE HOSPITAL MANAGEMENT</span>
                    <span>ADMIN REGISTRATION</span>
                </div>

                <div className="med-decoration med-decoration-one" />
                <div className="med-decoration med-decoration-two" />
                <div className="med-decoration med-decoration-three" />
            </section>

            <section className="med-login-panel">
                <div className="med-login-card">

                    <div className="med-mobile-brand">
                        <span className="med-brand-mark">✚</span>
                        <span>MED<span>CARE</span></span>
                    </div>

                    <div className="med-card-heading">
                        <div className="med-heading-kicker">
                            ADMIN ACCOUNT REQUEST
                        </div>

                        <h2>Create Admin account</h2>

                        <p>
                            Submit your details for approval by the
                            MEDCARE Super Admin.
                        </p>
                    </div>

                    {successMessage ? (
                        <div>
                            <div
                                className="med-login-security"
                                style={{
                                    padding: "16px",
                                    margin: "20px 0",
                                    lineHeight: "1.6"
                                }}
                                role="status"
                            >
                                <strong>Registration submitted</strong>
                                <p>{successMessage}</p>
                                <p>
                                    You can sign in after your account
                                    has been approved.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="med-submit-button"
                                onClick={onBackToLogin}
                            >
                                Back to login
                            </button>
                        </div>
                    ) : (
                        <form
                            onSubmit={handleSubmit}
                            className="med-login-form"
                        >

                            <div className="med-input-group">
                                <label
                                    htmlFor="admin-name"
                                    className="med-field-label"
                                >
                                    Full name
                                </label>

                                <div className="med-input-wrap">
                                    <input
                                        id="admin-name"
                                        name="name"
                                        type="text"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Enter your full name"
                                        maxLength={100}
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div className="med-input-group">
                                <label
                                    htmlFor="admin-email"
                                    className="med-field-label"
                                >
                                    Email address
                                </label>

                                <div className="med-input-wrap">
                                    <input
                                        id="admin-email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="Enter your email address"
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div className="med-input-group">
                                <label
                                    htmlFor="admin-username"
                                    className="med-field-label"
                                >
                                    Username
                                </label>

                                <div className="med-input-wrap">
                                    <input
                                        id="admin-username"
                                        name="username"
                                        type="text"
                                        autoComplete="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        placeholder="Choose a username"
                                        maxLength={50}
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div className="med-input-group">
                                <label
                                    htmlFor="admin-password"
                                    className="med-field-label"
                                >
                                    Password
                                </label>

                                <div className="med-input-wrap">
                                    <input
                                        id="admin-password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="new-password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Create a password"
                                        maxLength={100}
                                        disabled={loading}
                                    />

                                    <button
                                        type="button"
                                        className="med-password-toggle"
                                        onClick={() =>
                                            setShowPassword((value) => !value)
                                        }
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            <div className="med-input-group">
                                <label
                                    htmlFor="admin-confirm-password"
                                    className="med-field-label"
                                >
                                    Confirm password
                                </label>

                                <div className="med-input-wrap">
                                    <input
                                        id="admin-confirm-password"
                                        name="confirmPassword"
                                        type={
                                            showConfirmPassword
                                                ? "text"
                                                : "password"
                                        }
                                        autoComplete="new-password"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="Re-enter your password"
                                        maxLength={100}
                                        disabled={loading}
                                    />

                                    <button
                                        type="button"
                                        className="med-password-toggle"
                                        onClick={() =>
                                            setShowConfirmPassword(
                                                (value) => !value
                                            )
                                        }
                                    >
                                        {showConfirmPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            <div
                                className="med-login-security"
                                style={{
                                    marginTop: "12px",
                                    lineHeight: "1.6"
                                }}
                            >
                                Your account will remain pending until
                                the Super Admin approves your request.
                            </div>

                            {errorMessage && (
                                <div
                                    className="med-login-error"
                                    role="alert"
                                >
                                    <span aria-hidden="true">!</span>
                                    {errorMessage}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="med-submit-button"
                                disabled={loading}
                            >
                                {loading
                                    ? "Submitting request..."
                                    : "Submit registration"}
                            </button>

                        </form>
                    )}

                    <div className="med-register-links">
                        <p>
                            Already have an account?{" "}
                            <button
                                type="button"
                                onClick={onBackToLogin}
                                disabled={loading}
                            >
                                Sign in
                            </button>
                        </p>
                    </div>

                    <div className="med-login-security">
                        <span aria-hidden="true">▣</span>
                        Secure MEDCARE administrative registration
                    </div>

                </div>

                <div className="med-panel-copyright">
                    © {new Date().getFullYear()} MEDCARE. All rights reserved.
                </div>
            </section>

        </main>
    );
}

export default AdminRegistration;
