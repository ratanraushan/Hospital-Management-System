import { useState } from "react";
import "./DoctorRegister.css";

function DoctorRegister({ onBackToLogin }) {

    const [doctorId, setDoctorId] = useState("");
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);


    // =========================================
    // CREATE DOCTOR ACCOUNT
    // =========================================

    const handleRegister = async (e) => {

        e.preventDefault();

        if (
            !doctorId ||
            !email ||
            !username ||
            !password ||
            !confirmPassword
        ) {
            alert("Please fill all fields.");
            return;
        }


        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }


        setLoading(true);


        try {

            const response = await fetch(
                "http://https://hospital-management-system-production-e9d93f53.up.railway.app/api/doctor-account/register",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        doctorId: doctorId.trim(),
                        email: email.trim(),
                        username: username.trim(),
                        password: password,
                        confirmPassword: confirmPassword
                    })
                }
            );


            const data = await response.json();


            if (response.ok) {

                alert(
                    "Doctor account created successfully! You can now login."
                );


                // Clear form

                setDoctorId("");
                setEmail("");
                setUsername("");
                setPassword("");
                setConfirmPassword("");


                // Return to login

                if (onBackToLogin) {
                    onBackToLogin();
                }

            } else {

                alert(
                    data.message ||
                    data.error ||
                    "Unable to create doctor account."
                );
            }

        } catch (error) {

            console.error(
                "Doctor registration error:",
                error
            );

            alert(
                "Cannot connect to backend."
            );

        } finally {

            setLoading(false);

        }
    };


    return (

        <div className="doctor-register-page">

            <div className="doctor-register-card">


                {/* =================================
                    HEADER
                ================================= */}

                <div className="doctor-register-header">

                    <div className="doctor-register-logo">
                        🏥
                    </div>

                    <h1>
                        MEDCARE
                    </h1>

                    <p>
                        Doctor Account Registration
                    </p>

                </div>


                {/* =================================
                    FORM
                ================================= */}

                <form
                    onSubmit={handleRegister}
                    className="doctor-register-form"
                >


                    {/* DOCTOR ID */}

                    <div className="form-group">

                        <label>
                            Doctor ID
                        </label>

                        <input
                            type="text"
                            value={doctorId}
                            onChange={(e) =>
                                setDoctorId(e.target.value)
                            }
                            placeholder="Enter Doctor ID (e.g. D001)"
                        />

                    </div>


                    {/* EMAIL */}

                    <div className="form-group">

                        <label>
                            Registered Email
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            placeholder="Enter registered email"
                        />

                    </div>


                    {/* USERNAME */}

                    <div className="form-group">

                        <label>
                            Username
                        </label>

                        <input
                            type="text"
                            value={username}
                            onChange={(e) =>
                                setUsername(e.target.value)
                            }
                            placeholder="Create your username"
                        />

                    </div>


                    {/* PASSWORD */}

                    <div className="form-group">

                        <label>
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            placeholder="Create password"
                        />

                    </div>


                    {/* CONFIRM PASSWORD */}

                    <div className="form-group">

                        <label>
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) =>
                                setConfirmPassword(
                                    e.target.value
                                )
                            }
                            placeholder="Confirm password"
                        />

                    </div>


                    {/* REGISTER */}

                    <button
                        type="submit"
                        className="doctor-register-button"
                        disabled={loading}
                    >

                        {loading
                            ? "Creating Account..."
                            : "Create Doctor Account →"
                        }

                    </button>


                    {/* BACK */}

                    <button
                        type="button"
                        className="doctor-back-button"
                        onClick={() => {

                            if (onBackToLogin) {
                                onBackToLogin();
                            }

                        }}
                    >

                        ← Back to Login

                    </button>

                </form>

            </div>

        </div>
    );
}

export default DoctorRegister;