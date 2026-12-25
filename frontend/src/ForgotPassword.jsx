
import React, { useState } from "react";

const API = "https://hospital-management-system-production-e9d93f53.up.railway.app/api/auth";

function ForgotPassword({ onBackToLogin }) {

    const [step, setStep] = useState(1);

    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [role, setRole] = useState("Patient");

    const [otp, setOtp] = useState("");
    const [resetToken, setResetToken] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const clearMessages = () => {
        setMessage("");
        setError("");
    };

    const getResponseData = async (response) => {
        const text = await response.text();

        if (!text) return {};

        try {
            return JSON.parse(text);
        } catch {
            return text;
        }
    };

    // Common account details for all recovery requests.
    const getAccountDetails = () => ({
        email: email.trim(),
        username: username.trim(),
        role: role
    });

    // STEP 1: SEND OTP
    const handleSendOtp = async (e) => {

        e.preventDefault();
        clearMessages();

        if (!email.trim()) {
            setError("Please enter your registered email.");
            return;
        }

        if (!username.trim()) {
            setError("Please enter your registered username.");
            return;
        }

        if (!role) {
            setError("Please select your account role.");
            return;
        }

        setLoading(true);

        try {

            const response = await fetch(
                `${API}/forgot-password`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(getAccountDetails())
                }
            );

            const data = await getResponseData(response);

            if (!response.ok) {
                throw new Error(
                    data?.message || data || "Unable to send OTP."
                );
            }

            setMessage(
                typeof data === "string"
                    ? data
                    : data.message || "Please check your email for the OTP."
            );

            setStep(2);

        } catch (err) {

            setError(
                typeof err.message === "string"
                    ? err.message
                    : "Unable to connect to the server."
            );

        } finally {
            setLoading(false);
        }
    };

    // STEP 2: VERIFY OTP
    const handleVerifyOtp = async (e) => {

        e.preventDefault();
        clearMessages();

        if (!/^\d{6}$/.test(otp)) {
            setError("Please enter a valid six-digit OTP.");
            return;
        }

        setLoading(true);

        try {

            const response = await fetch(
                `${API}/verify-otp`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        ...getAccountDetails(),
                        otp: otp
                    })
                }
            );

            const data = await getResponseData(response);

            if (!response.ok) {
                throw new Error(
                    data?.message || data || "OTP verification failed."
                );
            }

            const token =
                typeof data === "string"
                    ? data
                    : data.resetToken || data.token;

            if (!token) {
                throw new Error(
                    "Reset token was not received from the server."
                );
            }

            setResetToken(token);
            setMessage("Email verified successfully.");
            setStep(3);

        } catch (err) {

            setError(err.message || "OTP verification failed.");

        } finally {
            setLoading(false);
        }
    };

    // RESEND OTP
    const handleResendOtp = async () => {

        clearMessages();
        setLoading(true);

        try {

            const response = await fetch(
                `${API}/resend-otp`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(getAccountDetails())
                }
            );

            const data = await getResponseData(response);

            if (!response.ok) {
                throw new Error(
                    data?.message || data || "Unable to resend OTP."
                );
            }

            setMessage(
                typeof data === "string"
                    ? data
                    : data.message || "Please check your email."
            );

            setOtp("");

        } catch (err) {

            setError(err.message || "Unable to resend OTP.");

        } finally {
            setLoading(false);
        }
    };

    // STEP 3: RESET PASSWORD
    const handleResetPassword = async (e) => {

        e.preventDefault();
        clearMessages();

        if (newPassword.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {

            const response = await fetch(
                `${API}/reset-password`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        ...getAccountDetails(),
                        resetToken: resetToken,
                        newPassword: newPassword
                    })
                }
            );

            const data = await getResponseData(response);

            if (!response.ok) {
                throw new Error(
                    data?.message || data || "Password reset failed."
                );
            }

            setMessage(
                typeof data === "string"
                    ? data
                    : data.message || "Password reset successfully."
            );

            setStep(4);

            setNewPassword("");
            setConfirmPassword("");
            setResetToken("");

        } catch (err) {

            setError(err.message || "Unable to reset password.");

        } finally {
            setLoading(false);
        }
    };

    const styles = {

        page: {
            minHeight: "100vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            background: "linear-gradient(135deg, #eaf4ff, #f5f8fc)",
            padding: "20px",
            fontFamily: "Arial, sans-serif"
        },

        card: {
            width: "100%",
            maxWidth: "430px",
            background: "#ffffff",
            padding: "35px",
            borderRadius: "16px",
            boxShadow: "0 8px 35px rgba(0,0,0,0.10)",
            boxSizing: "border-box"
        },

        heading: {
            textAlign: "center",
            color: "#123b61",
            marginBottom: "10px"
        },

        subtitle: {
            textAlign: "center",
            color: "#718096",
            fontSize: "14px",
            lineHeight: "1.6",
            marginBottom: "25px"
        },

        label: {
            display: "block",
            fontWeight: "600",
            marginBottom: "8px",
            color: "#344054"
        },

        input: {
            width: "100%",
            padding: "13px",
            border: "1px solid #d0d5dd",
            borderRadius: "8px",
            boxSizing: "border-box",
            fontSize: "15px",
            marginBottom: "18px"
        },

        button: {
            width: "100%",
            padding: "13px",
            background: "#0878c9",
            color: "white",
            border: "none",
            borderRadius: "8px",
            fontSize: "15px",
            fontWeight: "600",
            cursor: "pointer"
        },

        secondaryButton: {
            width: "100%",
            padding: "10px",
            marginTop: "12px",
            background: "#ffffff",
            color: "#0878c9",
            border: "1px solid #0878c9",
            borderRadius: "8px",
            fontSize: "14px",
            fontWeight: "600",
            cursor: "pointer"
        },

        back: {
            display: "block",
            textAlign: "center",
            marginTop: "22px",
            color: "#0878c9",
            cursor: "pointer",
            textDecoration: "none",
            fontSize: "14px"
        },

        message: {
            padding: "11px",
            borderRadius: "7px",
            background: "#e8f7ee",
            color: "#16743b",
            marginBottom: "16px",
            fontSize: "13px"
        },

        error: {
            padding: "11px",
            borderRadius: "7px",
            background: "#fff0f0",
            color: "#c62828",
            marginBottom: "16px",
            fontSize: "13px"
        }
    };

    return (

        <div style={styles.page}>

            <div style={styles.card}>

                <h2 style={styles.heading}>🏥 MEDCARE</h2>

                <h2 style={{ textAlign: "center", color: "#253858" }}>

                    {step === 1 && "Forgot Password?"}
                    {step === 2 && "Verify Your Email"}
                    {step === 3 && "Create New Password"}
                    {step === 4 && "Password Updated!"}

                </h2>

                <p style={styles.subtitle}>

                    {step === 1 &&
                        "Enter your account details to receive a verification OTP."}

                    {step === 2 &&
                        "Enter the six-digit OTP sent to your registered email."}

                    {step === 3 &&
                        "Create a new password for your MEDCARE account."}

                    {step === 4 &&
                        "Your password has been changed successfully. You can now log in."}

                </p>

                {message && (
                    <div style={styles.message}>{message}</div>
                )}

                {error && (
                    <div style={styles.error}>{error}</div>
                )}

                {/* STEP 1 */}
                {step === 1 && (

                    <form onSubmit={handleSendOtp}>

                        <label style={styles.label}>
                            Account Role
                        </label>

                        <select
                            style={styles.input}
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            required
                        >
                            <option value="Patient">Patient</option>
                            <option value="Doctor">Doctor</option>
                        </select>

                        <label style={styles.label}>
                            Registered Username
                        </label>

                        <input
                            style={styles.input}
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter your username"
                            required
                        />

                        <label style={styles.label}>
                            Registered Email
                        </label>

                        <input
                            style={styles.input}
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your registered email"
                            required
                        />

                        <button
                            style={{
                                ...styles.button,
                                opacity: loading ? 0.7 : 1
                            }}
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? "Sending..." : "Send OTP"}
                        </button>

                    </form>

                )}

                {/* STEP 2 */}
                {step === 2 && (

                    <form onSubmit={handleVerifyOtp}>

                        <label style={styles.label}>
                            Enter OTP
                        </label>

                        <input
                            style={styles.input}
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={otp}
                            onChange={(e) =>
                                setOtp(e.target.value.replace(/\D/g, ""))
                            }
                            placeholder="Enter 6-digit OTP"
                            required
                        />

                        <button
                            style={styles.button}
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? "Verifying..." : "Verify OTP"}
                        </button>

                        <button
                            style={{
                                ...styles.secondaryButton,
                                opacity: loading ? 0.7 : 1
                            }}
                            type="button"
                            onClick={handleResendOtp}
                            disabled={loading}
                        >
                            Resend OTP
                        </button>

                    </form>

                )}

                {/* STEP 3 */}
                {step === 3 && (

                    <form onSubmit={handleResetPassword}>

                        <label style={styles.label}>
                            New Password
                        </label>

                        <input
                            style={styles.input}
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Enter new password"
                            minLength={8}
                            required
                        />

                        <label style={styles.label}>
                            Confirm Password
                        </label>

                        <input
                            style={styles.input}
                            type="password"
                            value={confirmPassword}
                            onChange={(e) =>
                                setConfirmPassword(e.target.value)
                            }
                            placeholder="Confirm new password"
                            minLength={8}
                            required
                        />

                        <button
                            style={styles.button}
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? "Updating..." : "Reset Password"}
                        </button>

                    </form>

                )}

                {/* STEP 4 */}
                {step === 4 && (

                    <button
                        style={styles.button}
                        onClick={onBackToLogin}
                    >
                        Back to Login
                    </button>

                )}

                {step !== 4 && (

                    <a
                        style={styles.back}
                        href="#"
                        onClick={(e) => {
                            e.preventDefault();
                            onBackToLogin();
                        }}
                    >
                        ← Back to Login
                    </a>

                )}

            </div>

        </div>
    );
}

export default ForgotPassword;
