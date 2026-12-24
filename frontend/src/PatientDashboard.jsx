import { useState } from "react";
import "./PatientDashboard.css";

import PatientProfile from "./PatientProfile";
import BookAppointment from "./BookAppointment";
import MyAppointments from "./MyAppointments";
import Prescription from "./Prescription";

function PatientDashboard() {

    const [activePage, setActivePage] = useState("dashboard");

    const handleLogout = () => {
        localStorage.removeItem("patientId");
        localStorage.removeItem("username");
        localStorage.removeItem("role");

        window.location.reload();
    };

    return (

        <div className="patient-dashboard">

            {/* =========================================
                SIDEBAR
            ========================================= */}

            <aside className="patient-sidebar">

                <div className="patient-logo">
                    🏥 MedCare
                </div>


                <div className="patient-menu">

                    <button
                        onClick={() => setActivePage("dashboard")}
                    >
                        🏠 Dashboard
                    </button>


                    <button
                        onClick={() => setActivePage("profile")}
                    >
                        👤 My Profile
                    </button>


                    <button
                        onClick={() => setActivePage("appointment")}
                    >
                        📅 Book Appointment
                    </button>


                    <button
                        onClick={() => setActivePage("appointments")}
                    >
                        📋 My Appointments
                    </button>


                    <button
                        onClick={() => setActivePage("prescriptions")}
                    >
                        💊 Prescriptions
                    </button>

                </div>


                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    🚪 Logout
                </button>

            </aside>


            {/* =========================================
                MAIN CONTENT
            ========================================= */}

            <main className="patient-main">


                {/* =====================================
                    DASHBOARD
                ===================================== */}

                {activePage === "dashboard" && (

                    <>

                        <div className="patient-header">

                            <div>

                                <p>
                                    WELCOME BACK
                                </p>

                                <h1>
                                    Patient Dashboard
                                </h1>

                                <span>
                                    Manage your healthcare easily with MedCare.
                                </span>

                            </div>


                            <div className="patient-avatar">
                                👤
                            </div>

                        </div>


                        <div className="patient-cards">


                            {/* PROFILE */}

                            <div
                                className="patient-card"
                                onClick={() => setActivePage("profile")}
                            >

                                <div className="card-icon">
                                    👤
                                </div>

                                <h3>
                                    My Profile
                                </h3>

                                <p>
                                    View and update your personal information.
                                </p>

                            </div>


                            {/* BOOK APPOINTMENT */}

                            <div
                                className="patient-card"
                                onClick={() => setActivePage("appointment")}
                            >

                                <div className="card-icon">
                                    📅
                                </div>

                                <h3>
                                    Book Appointment
                                </h3>

                                <p>
                                    Find a doctor and schedule an appointment.
                                </p>

                            </div>


                            {/* MY APPOINTMENTS */}

                            <div
                                className="patient-card"
                                onClick={() => setActivePage("appointments")}
                            >

                                <div className="card-icon">
                                    📋
                                </div>

                                <h3>
                                    My Appointments
                                </h3>

                                <p>
                                    View your upcoming and previous appointments.
                                </p>

                            </div>


                            {/* PRESCRIPTIONS */}

                            <div
                                className="patient-card"
                                onClick={() => setActivePage("prescriptions")}
                            >

                                <div className="card-icon">
                                    💊
                                </div>

                                <h3>
                                    Prescriptions
                                </h3>

                                <p>
                                    View medicines prescribed by doctors.
                                </p>

                            </div>

                        </div>


                        <div className="patient-welcome">

                            <h2>
                                Your Healthcare, Simplified
                            </h2>

                            <p>
                                Book appointments with doctors, manage your
                                profile and access your prescriptions from one
                                convenient place.
                            </p>

                        </div>

                    </>

                )}


                {/* =====================================
                    MY PROFILE
                ===================================== */}

                {activePage === "profile" && (

                    <PatientProfile />

                )}


                {/* =====================================
                    BOOK APPOINTMENT
                ===================================== */}

                {activePage === "appointment" && (

                    <BookAppointment />

                )}


                {/* =====================================
                    MY APPOINTMENTS
                ===================================== */}

                {activePage === "appointments" && (

                    <MyAppointments />

                )}


                {/* =====================================
                    PRESCRIPTIONS
                ===================================== */}

                {activePage === "prescriptions" && (
    <Prescription />
)}
</main>
</div>
);
}

export default PatientDashboard;