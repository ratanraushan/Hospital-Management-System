import { useState } from "react";
import "./Login.css";

function PatientRegister({ onBackToLogin }) {

    const [form, setForm] = useState({
        username: "",
        password: "",
        confirmPassword: "",
        name: "",
        dateOfBirth: "",
        gender: "",
        phone: "",
        email: "",
        address: "",
        bloodGroup: "",
        emergencyContact: ""
    });

    const [registering, setRegistering] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previousForm) => ({
            ...previousForm,
            [name]: value
        }));
    };

    const handleRegister = async (e) => {

        e.preventDefault();

        if (
            !form.username ||
            !form.password ||
            !form.confirmPassword ||
            !form.name ||
            !form.dateOfBirth ||
            !form.gender ||
            !form.phone ||
            !form.email ||
            !form.address
        ) {
            alert("Please fill all required fields.");
            return;
        }

        if (form.password !== form.confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        if (form.password.length < 6) {
            alert("Password must contain at least 6 characters.");
            return;
        }

        setRegistering(true);

        try {

            const response = await fetch(
                "http://https://hospital-management-system-production-e9d93f53.up.railway.app/api/auth/register",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        username: form.username,
                        password: form.password,
                        name: form.name,
                        dateOfBirth: form.dateOfBirth,
                        gender: form.gender,
                        phone: form.phone,
                        email: form.email,
                        address: form.address,
                        bloodGroup: form.bloodGroup,
                        emergencyContact: form.emergencyContact
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {

                alert(
                    `Registration successful!\n\nYour Patient ID is: ${data.patientId}\n\nPlease use your username and password to login.`
                );

                if (onBackToLogin) {
                    onBackToLogin();
                }

                return;
            }

            alert(
                data.message ||
                "Registration failed."
            );

        } catch (error) {

            console.error(
                "Registration error:",
                error
            );

            alert(
                "Cannot connect to backend."
            );

        } finally {

            setRegistering(false);
        }
    };

    return (

        <div className="register-page">

            {/* =========================================
                LEFT PANEL
            ========================================= */}

            <div className="register-left">

                <div className="register-brand">
                    🏥 <span>MEDCARE</span>
                </div>

                <div className="register-message">

                    <p className="register-small-title">
                        WELCOME TO MEDCARE
                    </p>

                    <h1>
                        Your Health,
                        <br />
                        <span>Our Priority.</span>
                    </h1>

                    <p>
                        Create your patient account and manage
                        appointments, prescriptions and healthcare
                        information from one secure place.
                    </p>

                    <div className="register-features">

                        <div>
                            <span>✓</span>
                            Easy appointment booking
                        </div>

                        <div>
                            <span>✓</span>
                            Access your prescriptions
                        </div>

                        <div>
                            <span>✓</span>
                            Manage your healthcare profile
                        </div>

                    </div>

                </div>

            </div>


            {/* =========================================
                RIGHT PANEL
            ========================================= */}

            <div className="register-right">

                <div className="register-box">

                    {/* HEADER */}

                    <div className="register-heading">

                        <div className="register-icon">
                            🏥
                        </div>

                        <div>
                            <h2>
                                Create Patient Account
                            </h2>

                            <p>
                                Enter your information to get started.
                            </p>
                        </div>

                    </div>


                    <form
                        className="register-form"
                        onSubmit={handleRegister}
                    >

                        {/* =================================
                            ACCOUNT INFORMATION
                        ================================= */}

                        <div className="register-section">

                            <h3>
                                Account Information
                            </h3>

                            <span>
                                Create your login credentials
                            </span>

                        </div>


                        <div className="register-grid register-grid-2">

                            <div className="register-field">

                                <label>
                                    Username <b>*</b>
                                </label>

                                <input
                                    type="text"
                                    name="username"
                                    value={form.username}
                                    onChange={handleChange}
                                    placeholder="Create username"
                                />

                            </div>


                            <div className="register-field">

                                <label>
                                    Password <b>*</b>
                                </label>

                                <input
                                    type="password"
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="Create password"
                                />

                            </div>


                            <div className="register-field register-full">

                                <label>
                                    Confirm Password <b>*</b>
                                </label>

                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={form.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Confirm password"
                                />

                            </div>

                        </div>


                        {/* =================================
                            PERSONAL INFORMATION
                        ================================= */}

                        <div className="register-section">

                            <h3>
                                Personal Information
                            </h3>

                            <span>
                                Tell us about yourself
                            </span>

                        </div>


                        <div className="register-grid register-grid-2">

                            <div className="register-field register-full">

                                <label>
                                    Full Name <b>*</b>
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                />

                            </div>


                            <div className="register-field">

                                <label>
                                    Date of Birth <b>*</b>
                                </label>

                                <input
                                    type="date"
                                    name="dateOfBirth"
                                    value={form.dateOfBirth}
                                    onChange={handleChange}
                                />

                            </div>


                            <div className="register-field">

                                <label>
                                    Gender <b>*</b>
                                </label>

                                <select
                                    name="gender"
                                    value={form.gender}
                                    onChange={handleChange}
                                >

                                    <option value="">
                                        Select Gender
                                    </option>

                                    <option value="Male">
                                        Male
                                    </option>

                                    <option value="Female">
                                        Female
                                    </option>

                                    <option value="Other">
                                        Other
                                    </option>

                                </select>

                            </div>


                            <div className="register-field register-full">

                                <label>
                                    Blood Group
                                </label>

                                <select
                                    name="bloodGroup"
                                    value={form.bloodGroup}
                                    onChange={handleChange}
                                >

                                    <option value="">
                                        Select Blood Group
                                    </option>

                                    <option value="A+">A+</option>
                                    <option value="A-">A-</option>
                                    <option value="B+">B+</option>
                                    <option value="B-">B-</option>
                                    <option value="AB+">AB+</option>
                                    <option value="AB-">AB-</option>
                                    <option value="O+">O+</option>
                                    <option value="O-">O-</option>

                                </select>

                            </div>

                        </div>


                        {/* =================================
                            CONTACT INFORMATION
                        ================================= */}

                        <div className="register-section">

                            <h3>
                                Contact Information
                            </h3>

                            <span>
                                How can we reach you?
                            </span>

                        </div>


                        <div className="register-grid register-grid-2">

                            <div className="register-field">

                                <label>
                                    Phone <b>*</b>
                                </label>

                                <input
                                    type="tel"
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                    placeholder="Enter phone number"
                                />

                            </div>


                            <div className="register-field">

                                <label>
                                    Email <b>*</b>
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="Enter email address"
                                />

                            </div>


                            <div className="register-field register-full">

                                <label>
                                    Address <b>*</b>
                                </label>

                                <textarea
                                    name="address"
                                    value={form.address}
                                    onChange={handleChange}
                                    placeholder="Enter your complete address"
                                    rows="3"
                                />

                            </div>


                            <div className="register-field register-full">

                                <label>
                                    Emergency Contact
                                </label>

                                <input
                                    type="tel"
                                    name="emergencyContact"
                                    value={form.emergencyContact}
                                    onChange={handleChange}
                                    placeholder="Emergency contact number"
                                />

                            </div>

                        </div>


                        {/* =================================
                            BUTTON
                        ================================= */}

                        <button
                            type="submit"
                            className="register-button"
                            disabled={registering}
                        >

                            {registering
                                ? "Creating Account..."
                                : "Create Patient Account →"
                            }

                        </button>

                    </form>


                    <div className="register-login">

                        Already have an account?

                        <button
                            type="button"
                            onClick={onBackToLogin}
                        >
                            Sign In
                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default PatientRegister;