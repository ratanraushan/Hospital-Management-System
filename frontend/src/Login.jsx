
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import "./Login.css";

import PatientRegister from "./PatientRegister";
import DoctorRegister from "./DoctorRegister";
import ForgotPassword from "./ForgotPassword";
import AdminRegistration from "./AdminRegistration";
const API_BASE_URL = import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV
        ? "http://localhost:8080"
        : "https://hospital-management-system-production-e9d93f53.up.railway.app");

const API = `${API_BASE_URL}/api/auth`;


const GOOGLE_CLIENT_ID =
    "290778367172-g2fjhldae0m9k4fd1376qd8ncho94rdh.apps.googleusercontent.com";

const ROLE_OPTIONS = [
    { value: "Patient", icon: "♙", title: "Patient", description: "Personal health access" },
    { value: "Doctor", icon: "✚", title: "Doctor", description: "Clinical workspace" },
    { value: "Admin", icon: "⌘", title: "Admin", description: "Hospital administration" }
];

function Login({ onLoginSuccess }) {
    const [role, setRole] = useState("Patient");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [showRegister, setShowRegister] = useState(false);
    const [showDoctorRegister, setShowDoctorRegister] = useState(false);
    const [showAdminRegister, setShowAdminRegister] = useState(false);
    const [showForgotPassword, setShowForgotPassword] = useState(false);

    const [googleReady, setGoogleReady] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // Admin MFA state
    const [mfaStep, setMfaStep] = useState("login");
    const [challengeToken, setChallengeToken] = useState("");
    const [mfaCode, setMfaCode] = useState("");
    const [setupData, setSetupData] = useState(null);
    const [recoveryCodes, setRecoveryCodes] = useState([]);

    const googleButtonRef = useRef(null);
    const selectedRoleRef = useRef(role);
    selectedRoleRef.current = role;

    const handleRoleChange = (newRole) => {
        setRole(newRole);
        setUsername("");
        setPassword("");
        setErrorMessage("");
    };

    const resetMfa = () => {
        setMfaStep("login");
        setChallengeToken("");
        setMfaCode("");
        setSetupData(null);
        setRecoveryCodes([]);
        setErrorMessage("");
    };

    const saveLoginData = async (data) => {
        if (!data || !data.role || !data.token) {
            setErrorMessage("The server returned an invalid login response.");
            return;
        }

        localStorage.setItem("username", data.username || "");
        localStorage.setItem("role", data.role);
        localStorage.setItem("token", data.token);

        if (data.patientId) {
            localStorage.setItem("patientId", String(data.patientId));
        } else {
            localStorage.removeItem("patientId");
        }

        if (data.doctorId) {
            localStorage.setItem("doctorId", String(data.doctorId));

            try {
                const doctorResponse = await fetch(
                    `${API_BASE_URL}/api/doctors`,
                    {
                        headers: {
                            Authorization: `Bearer ${data.token}`
                        }
                    }
                );

                if (doctorResponse.ok) {
                    const doctors = await doctorResponse.json();

                    const doctor = doctors.find(
                        (item) =>
                            String(item.doctorId) === String(data.doctorId)
                    );

                    if (doctor?.name) {
                        localStorage.setItem("doctorName", doctor.name);
                    }
                }
            } catch (error) {
                console.error("Error loading doctor details:", error);
            }
        } else {
            localStorage.removeItem("doctorId");
            localStorage.removeItem("doctorName");
        }

        localStorage.setItem("user", JSON.stringify(data));

        if (onLoginSuccess) {
            onLoginSuccess(data);
        }
    };

    // =====================================
    // NORMAL LOGIN
    // =====================================

    const handleLogin = async (event) => {
        event?.preventDefault();

        if (!username.trim() || !password) {
            setErrorMessage("Enter your username and password to continue.");
            return;
        }

        setLoading(true);
        setErrorMessage("");

        try {
            const response = await fetch(`${API}/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: username.trim(),
                    password,
                    role
                })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                setErrorMessage(
                    data.message || data.error || "Invalid username or password."
                );
                return;
            }

            // Admin password is correct, but MFA is still required.
            if (data.mfaRequired) {
                if (!data.mfaChallengeToken) {
                    setErrorMessage("The server did not return an MFA challenge.");
                    return;
                }

                setChallengeToken(data.mfaChallengeToken);

                const setupRequired = String(data.message || "")
                    .toLowerCase()
                    .includes("setup is required");

                if (setupRequired) {
                    await beginMfaSetup(data.mfaChallengeToken);
                } else {
                    setMfaStep("verify");
                }

                return;
            }

            await saveLoginData(data);
        } catch (error) {
            console.error("Login error:", error);
            setErrorMessage(
                "Cannot connect to the MEDCARE server. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // =====================================
    // START ADMIN MFA SETUP
    // =====================================

    const beginMfaSetup = async (token) => {
        setLoading(true);
        setErrorMessage("");

        try {
            const response = await fetch(`${API}/admin/mfa/setup`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    challengeToken: token
                })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                setErrorMessage(
                    data.message || "Unable to start authenticator setup."
                );
                return;
            }

            setSetupData(data);
            setMfaStep("setup");
        } catch (error) {
            console.error("MFA setup error:", error);
            setErrorMessage("Unable to connect to the MEDCARE server.");
        } finally {
            setLoading(false);
        }
    };

    // =====================================
    // CONFIRM ADMIN MFA SETUP
    // =====================================

    const handleConfirmSetup = async (event) => {
        event.preventDefault();

        if (!/^\d{6}$/.test(mfaCode)) {
            setErrorMessage("Enter a valid six-digit authenticator code.");
            return;
        }

        setLoading(true);
        setErrorMessage("");

        try {
            const response = await fetch(`${API}/admin/mfa/confirm`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    challengeToken,
                    code: mfaCode
                })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                setErrorMessage(
                    data.message || "Authenticator verification failed."
                );
                return;
            }

            setRecoveryCodes(data.recoveryCodes || []);
            setMfaCode("");
            setMfaStep("recovery");
        } catch (error) {
            console.error("MFA confirmation error:", error);
            setErrorMessage("Unable to confirm authenticator setup.");
        } finally {
            setLoading(false);
        }
    };

    // =====================================
    // ADMIN MFA LOGIN VERIFICATION
    // =====================================

    const handleVerifyMfa = async (event) => {
        event.preventDefault();

        if (!mfaCode.trim()) {
            setErrorMessage("Enter your authenticator or recovery code.");
            return;
        }

        setLoading(true);
        setErrorMessage("");

        try {
            const response = await fetch(`${API}/admin/mfa/verify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    challengeToken,
                    code: mfaCode.trim()
                })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                setErrorMessage(
                    data.message || "MFA verification failed."
                );
                return;
            }

            await saveLoginData(data);
        } catch (error) {
            console.error("MFA verification error:", error);
            setErrorMessage("Unable to connect to the MEDCARE server.");
        } finally {
            setLoading(false);
        }
    };

    // =====================================
    // GOOGLE LOGIN
    // =====================================

    const handleGoogleCredential = async (credentialResponse) => {
        const idToken = credentialResponse?.credential;

        if (!idToken) {
            setErrorMessage("Google did not provide an ID token. Please try again.");
            return;
        }

        setLoading(true);
        setErrorMessage("");

        try {
            const response = await fetch(`${API}/google`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ idToken })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                setErrorMessage(
                    data.message || data.error || "Google sign-in failed."
                );
                return;
            }

            // Check whether the selected role matches the Google account.
            const selectedRole = selectedRoleRef.current;

            if (
                String(data.role).toLowerCase() !==
                String(selectedRole).toLowerCase()
            ) {
                setErrorMessage(
                    `This Google account is registered as ${data.role}. Select ${data.role} to continue.`
                );
                return;
            }

            // Admin Google login must complete MFA before access is granted.
            if (data.mfaRequired) {
                if (!data.mfaChallengeToken) {
                    setErrorMessage(
                        "The server did not return an MFA challenge."
                    );
                    return;
                }

                setChallengeToken(data.mfaChallengeToken);

                const setupRequired = String(data.message || "")
                    .toLowerCase()
                    .includes("setup is required");

                if (setupRequired) {
                    await beginMfaSetup(data.mfaChallengeToken);
                } else {
                    setMfaCode("");
                    setMfaStep("verify");
                }

                return;
            }

            // Patient and Doctor login, or Admin after MFA is not required.
            await saveLoginData(data);

        } catch (error) {
            console.error("Google login error:", error);
            setErrorMessage("Unable to connect to the MEDCARE server.");
        } finally {
            setLoading(false);
        }
    };

    // =====================================
    // GOOGLE INITIALIZATION
    // =====================================

    useEffect(() => {
        let cancelled = false;

        const initializeGoogle = () => {
            if (cancelled || !window.google?.accounts?.id) return;

            window.google.accounts.id.initialize({
                client_id: GOOGLE_CLIENT_ID,
                callback: handleGoogleCredential
            });

            setGoogleReady(true);

            if (googleButtonRef.current) {
                googleButtonRef.current.innerHTML = "";

                window.google.accounts.id.renderButton(
                    googleButtonRef.current,
                    {
                        theme: "outline",
                        size: "large",
                        shape: "pill",
                        text: "continue_with",
                        width: 300
                    }
                );
            }
        };

        if (window.google?.accounts?.id) {
            initializeGoogle();
        } else {
            let script = document.getElementById(
                "google-identity-services"
            );

            if (!script) {
                script = document.createElement("script");
                script.id = "google-identity-services";
                script.src = "https://accounts.google.com/gsi/client";
                script.async = true;
                script.defer = true;
                document.head.appendChild(script);
            }

            script.addEventListener("load", initializeGoogle);

            if (script.dataset.loaded === "true") {
                initializeGoogle();
            }

            script.addEventListener("error", () => {
                if (!cancelled) {
                    setErrorMessage(
                        "Google sign-in is temporarily unavailable."
                    );
                }
            });
        }

        return () => {
            cancelled = true;

            if (window.google?.accounts?.id) {
                window.google.accounts.id.cancel();
            }
        };
    }, []);

    // =====================================
    // EXISTING REGISTRATION / RECOVERY PAGES
    // =====================================

    if (showRegister) {
        return (
            <PatientRegister
                onBackToLogin={() => setShowRegister(false)}
            />
        );
    }

    if (showDoctorRegister) {
        return (
            <DoctorRegister
                onBackToLogin={() => setShowDoctorRegister(false)}
            />
        );
    }

    if (showAdminRegister) {
        return (
            <AdminRegistration
                onBackToLogin={() => setShowAdminRegister(false)}
            />
        );
    }

    if (showForgotPassword) {
        return (
            <ForgotPassword
                onBackToLogin={() => setShowForgotPassword(false)}
            />
        );
    }

    // =====================================
    // LOGIN PAGE
    // =====================================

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
                        YOUR HEALTH, CONNECTED
                    </div>

                    <h1>Care that moves<br /><em>with you.</em></h1>

                    <p>
                        One secure place to manage appointments, connect with
                        healthcare professionals and stay informed about your care.
                    </p>

                    <div className="med-showcase-points">
                        <div>
                            <span className="med-point-icon">✓</span>
                            <span>Simple appointment management</span>
                        </div>
                        <div>
                            <span className="med-point-icon">✓</span>
                            <span>Your care information in one place</span>
                        </div>
                        <div>
                            <span className="med-point-icon">✓</span>
                            <span>Designed for patients and care teams</span>
                        </div>
                    </div>
                </div>

                <div className="med-showcase-footer">
                    <span>MEDCARE HOSPITAL MANAGEMENT</span>
                    <span>SECURE ACCESS PORTAL</span>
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

                    {/* FIRST-TIME ADMIN MFA SETUP */}
                    {mfaStep === "setup" && setupData && (
                        <div className="med-card-heading">
                            <div className="med-heading-kicker">
                                ADMIN SECURITY SETUP
                            </div>

                            <h2>Set up authenticator</h2>

                            <p>
                                Scan this QR code using Google Authenticator
                                or Microsoft Authenticator.
                            </p>

                            <div style={{
                                display: "flex",
                                justifyContent: "center",
                                margin: "24px 0"
                            }}>
                                <div style={{
                                    background: "#ffffff",
                                    padding: "16px",
                                    borderRadius: "14px"
                                }}>
                                    <QRCodeSVG
                                        value={setupData.otpauthUri}
                                        size={210}
                                        level="H"
                                    />
                                </div>
                            </div>

                            <p>
                                Alternatively, enter this secret manually
                                into your authenticator application:
                            </p>

                            <div style={{
                                padding: "12px",
                                background: "#f1f5f9",
                                borderRadius: "8px",
                                wordBreak: "break-all",
                                fontWeight: "600",
                                textAlign: "center",
                                color: "#183b56"
                            }}>
                                {setupData.secret}
                            </div>

                            <form
                                onSubmit={handleConfirmSetup}
                                style={{ marginTop: "24px" }}
                            >
                                <label
                                    htmlFor="admin-setup-code"
                                    className="med-field-label"
                                >
                                    Enter the six-digit code
                                </label>

                                <div className="med-input-wrap">
                                    <input
                                        id="admin-setup-code"
                                        type="text"
                                        inputMode="numeric"
                                        autoComplete="one-time-code"
                                        maxLength={6}
                                        value={mfaCode}
                                        onChange={(event) =>
                                            setMfaCode(
                                                event.target.value
                                                    .replace(/\D/g, "")
                                                    .slice(0, 6)
                                            )
                                        }
                                        placeholder="000000"
                                        disabled={loading}
                                    />
                                </div>

                                {errorMessage && (
                                    <div className="med-login-error" role="alert">
                                        {errorMessage}
                                    </div>
                                )}

                                <button
                                    className="med-submit-button"
                                    type="submit"
                                    disabled={loading}
                                    style={{ marginTop: "18px" }}
                                >
                                    {loading
                                        ? "Verifying..."
                                        : "Confirm authenticator"}
                                </button>
                            </form>
                        </div>
                    )}

                    {/* ONE-TIME RECOVERY CODES */}
                    {mfaStep === "recovery" && (
                        <div className="med-card-heading">
                            <div className="med-heading-kicker">
                                SAVE YOUR RECOVERY CODES
                            </div>

                            <h2>Keep these codes safe</h2>

                            <p>
                                These codes can each be used once if you lose
                                access to your authenticator application.
                            </p>

                            <div style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "10px",
                                margin: "24px 0"
                            }}>
                                {recoveryCodes.map((code, index) => (
                                    <div
                                        key={index}
                                        style={{
                                            padding: "10px",
                                            background: "#f1f5f9",
                                            borderRadius: "8px",
                                            textAlign: "center",
                                            fontWeight: "600",
                                            fontFamily: "monospace",
                                            color: "#183b56"
                                        }}
                                    >
                                        {code}
                                    </div>
                                ))}
                            </div>

                            <button
                                type="button"
                                className="med-submit-button"
                                onClick={() => {
                                    navigator.clipboard?.writeText(
                                        recoveryCodes.join("\n")
                                    );
                                }}
                            >
                                Copy recovery codes
                            </button>

                            <p style={{ marginTop: "16px" }}>
                                Save these codes securely. They will not be
                                displayed again.
                            </p>

                            <button
                                type="button"
                                className="med-submit-button"
                                style={{ marginTop: "12px" }}
                                onClick={() => {
                                    setRecoveryCodes([]);
                                    setMfaCode("");
                                    setErrorMessage("");
                                    setMfaStep("verify");
                                }}
                            >
                                Continue to verification
                            </button>
                        </div>
                    )}

                    {/* ADMIN MFA LOGIN */}
                    {mfaStep === "verify" && (
                        <div className="med-card-heading">
                            <div className="med-heading-kicker">
                                ADDITIONAL SECURITY
                            </div>

                            <h2>Verify your identity</h2>

                            <p>
                                Enter the six-digit code from your
                                authenticator application, or use a recovery code.
                            </p>

                            <form onSubmit={handleVerifyMfa}>
                                <div className="med-input-group">
                                    <label
                                        htmlFor="admin-mfa-code"
                                        className="med-field-label"
                                    >
                                        Authenticator or recovery code
                                    </label>

                                    <div className="med-input-wrap">
                                        <input
                                            id="admin-mfa-code"
                                            type="text"
                                            autoComplete="one-time-code"
                                            value={mfaCode}
                                            onChange={(event) =>
                                                setMfaCode(event.target.value)
                                            }
                                            placeholder="Enter verification code"
                                            disabled={loading}
                                        />
                                    </div>
                                </div>

                                {errorMessage && (
                                    <div className="med-login-error" role="alert">
                                        {errorMessage}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    className="med-submit-button"
                                    disabled={loading}
                                >
                                    {loading
                                        ? "Verifying..."
                                        : "Verify and continue"}
                                </button>
                            </form>

                            <button
                                type="button"
                                className="med-text-button"
                                style={{ marginTop: "18px" }}
                                onClick={resetMfa}
                                disabled={loading}
                            >
                                Back to login
                            </button>
                        </div>
                    )}

                    {/* NORMAL LOGIN */}
                    {mfaStep === "login" && (
                        <>
                            <div className="med-card-heading">
                                <div className="med-heading-kicker">
                                    WELCOME BACK
                                </div>

                                <h2>Sign in to your account</h2>

                                <p>
                                    Choose your account type to continue to MEDCARE.
                                </p>
                            </div>

                            <form
                                onSubmit={handleLogin}
                                className="med-login-form"
                            >
                                <div className="med-field-label-row">
                                    <label className="med-field-label">
                                        I am signing in as
                                    </label>
                                </div>

                                <div
                                    className="med-role-grid"
                                    role="group"
                                    aria-label="Choose account type"
                                >
                                    {ROLE_OPTIONS.map((option) => (
                                        <button
                                            type="button"
                                            key={option.value}
                                            className={`med-role-option ${
                                                role === option.value
                                                    ? "is-selected"
                                                    : ""
                                            }`}
                                            onClick={() =>
                                                handleRoleChange(option.value)
                                            }
                                            aria-pressed={role === option.value}
                                        >
                                            <span className="med-role-icon">
                                                {option.icon}
                                            </span>

                                            <span className="med-role-copy">
                                                <strong>{option.title}</strong>
                                                <small>{option.description}</small>
                                            </span>

                                            <span className="med-role-check">✓</span>
                                        </button>
                                    ))}
                                </div>

                                <div className="med-input-group">
                                    <label
                                        htmlFor="med-username"
                                        className="med-field-label"
                                    >
                                        Username
                                    </label>

                                    <div className="med-input-wrap">
                                        <span
                                            className="med-input-icon"
                                            aria-hidden="true"
                                        >
                                            ◎
                                        </span>

                                        <input
                                            id="med-username"
                                            type="text"
                                            autoComplete="username"
                                            value={username}
                                            onChange={(event) =>
                                                setUsername(event.target.value)
                                            }
                                            placeholder={`Enter your ${role.toLowerCase()} username`}
                                            disabled={loading}
                                        />
                                    </div>
                                </div>

                                <div className="med-input-group">
                                    <div className="med-field-label-row">
                                        <label
                                            htmlFor="med-password"
                                            className="med-field-label"
                                        >
                                            Password
                                        </label>

                                        <button
                                            type="button"
                                            className="med-text-button"
                                            onClick={() =>
                                                setShowForgotPassword(true)
                                            }
                                        >
                                            Forgot password?
                                        </button>
                                    </div>

                                    <div className="med-input-wrap">
                                        <span
                                            className="med-input-icon"
                                            aria-hidden="true"
                                        >
                                            ⌑
                                        </span>

                                        <input
                                            id="med-password"
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            autoComplete="current-password"
                                            value={password}
                                            onChange={(event) =>
                                                setPassword(event.target.value)
                                            }
                                            placeholder="Enter your password"
                                            disabled={loading}
                                        />

                                        <button
                                            type="button"
                                            className="med-password-toggle"
                                            onClick={() =>
                                                setShowPassword(
                                                    (visible) => !visible
                                                )
                                            }
                                            aria-label={
                                                showPassword
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                        >
                                            {showPassword ? "Hide" : "Show"}
                                        </button>
                                    </div>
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
                                    className="med-submit-button"
                                    type="submit"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="med-spinner" />
                                            Signing you in...
                                        </>
                                    ) : (
                                        <>
                                            Sign in <span aria-hidden="true">→</span>
                                        </>
                                    )}
                                </button>
                            </form>

                            <div className="med-divider">
                                <span>OR CONTINUE WITH</span>
                            </div>

                            <div className="med-google-area">
                                <div
                                    ref={googleButtonRef}
                                    className="med-google-button"
                                />

                                {!googleReady && (
                                    <span className="med-google-loading">
                                        Preparing Google sign-in…
                                    </span>
                                )}
                            </div>

                            <div className="med-register-links">
                                {role === "Patient" && (
                                    <p>
                                        New to MEDCARE?{" "}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowRegister(true)
                                            }
                                        >
                                            Create patient account
                                        </button>
                                    </p>
                                )}

                                {role === "Doctor" && (
                                    <p>
                                        Have a Doctor ID?{" "}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowDoctorRegister(true)
                                            }
                                        >
                                            Activate doctor account
                                        </button>
                                    </p>
                                )}

                                {role === "Admin" && (
                                    <p>
                                        Need administrative access?{" "}
                                        <button
                                            type="button"
                                            onClick={() => setShowAdminRegister(true)}
                                        >
                                            Request Admin account
                                        </button>
                                    </p>
                                )}
                            </div>

                            <div className="med-login-security">
                                <span aria-hidden="true">▣</span>
                                Secure access to your healthcare workspace
                            </div>
                        </>
                    )}
                </div>

                <div className="med-panel-copyright">
                    © {new Date().getFullYear()} MEDCARE. All rights reserved.
                </div>
            </section>
        </main>
    );
}

export default Login;
