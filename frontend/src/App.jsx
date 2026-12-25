import { useEffect, useState } from "react";

import Login from "./Login";
import PatientDashboard from "./PatientDashboard";
import AdminDashboard from "./AdminDashboard";
import DoctorDashboard from "./DoctorDashboard";
import DoctorAppointments from "./DoctorAppointments";
import DoctorPatients from "./DoctorPatients";
import DoctorPrescriptions from "./DoctorPrescriptions";
import DoctorProfile from "./DoctorProfile";

// PUBLIC PAGES
import Doctors from "./Doctors";
import Services from "./Services";
import About from "./About";

import "./App.css";
import "./DoctorPortal.css";
import "./MedCareHome.css";

function App() {
  const [showLogin, setShowLogin] = useState(false);

  const [role, setRole] = useState(
    localStorage.getItem("role") || null
  );

  const [doctorPage, setDoctorPage] = useState(
    window.location.hash.replace("#", "") || "dashboard"
  );

  /* =========================================================
     PUBLIC PAGE
     home / services / doctors / about
  ========================================================= */

  const [publicPage, setPublicPage] = useState(
    window.location.pathname === "/services"
      ? "services"
      : window.location.pathname === "/doctors"
      ? "doctors"
      : window.location.pathname === "/about"
      ? "about"
      : "home"
  );

  /* =========================================================
     LOAD DOCTOR DATA
  ========================================================= */

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorsError, setDoctorsError] = useState("");

  /* =========================================================
     DOCTOR PORTAL HASH NAVIGATION
  ========================================================= */

  useEffect(() => {
    const handleHashChange = () => {
      const page =
        window.location.hash.replace("#", "") || "dashboard";

      setDoctorPage(page);

      window.scrollTo({
        top: 0,
        behavior: "instant",
      });
    };

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener(
        "hashchange",
        handleHashChange
      );
    };
  }, []);

  /* =========================================================
     PUBLIC PAGE BROWSER NAVIGATION
  ========================================================= */

  useEffect(() => {
    const handlePublicNavigation = () => {
      const path = window.location.pathname;

      if (path === "/services") {
        setPublicPage("services");
      } else if (path === "/doctors") {
        setPublicPage("doctors");
      } else if (path === "/about") {
        setPublicPage("about");
      } else {
        setPublicPage("home");
      }

      window.scrollTo({
        top: 0,
        behavior: "instant",
      });
    };

    window.addEventListener(
      "popstate",
      handlePublicNavigation
    );

    return () => {
      window.removeEventListener(
        "popstate",
        handlePublicNavigation
      );
    };
  }, []);

  /* =========================================================
     LOAD ACTUAL DOCTORS FROM DATABASE
     KEPT FOR EXISTING FUNCTIONALITY
  ========================================================= */

  useEffect(() => {
    if (role !== null || showLogin) {
      return;
    }

    const loadDoctors = async () => {
      try {
        setDoctorsLoading(true);
        setDoctorsError("");

        const response = await fetch(
         "https://hospital-management-system-production-e9d93f53.up.railway.app/api/doctors"
        );

        if (!response.ok) {
          throw new Error(
            `Failed to load doctors. Status: ${response.status}`
          );
        }

        const data = await response.json();

        if (Array.isArray(data)) {
          setDoctors(data);
        } else if (Array.isArray(data.doctors)) {
          setDoctors(data.doctors);
        } else if (Array.isArray(data.content)) {
          setDoctors(data.content);
        } else {
          setDoctors([]);
        }
      } catch (error) {
        console.error(
          "Error loading doctors:",
          error
        );

        setDoctorsError(
          "Unable to load doctors from the hospital database."
        );

        setDoctors([]);
      } finally {
        setDoctorsLoading(false);
      }
    };

    loadDoctors();
  }, [role, showLogin]);

  /* =========================================================
     PUBLIC NAVIGATION
  ========================================================= */

  const navigatePublic = (page) => {
    let path = "/";

    if (page === "services") {
      path = "/services";
    }

    if (page === "doctors") {
      path = "/doctors";
    }

    if (page === "about") {
      path = "/about";
    }

    window.history.pushState({}, "", path);

    setPublicPage(page);

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  };

  /* =========================================================
     DOCTOR NAVIGATION
  ========================================================= */

  const navigateDoctor = (page) => {
    if (window.location.hash === `#${page}`) {
      setDoctorPage(page);

      window.scrollTo({
        top: 0,
        behavior: "instant",
      });

      return;
    }

    window.location.hash = page;
  };

  /* =========================================================
     LOGIN SUCCESS
  ========================================================= */

  const handleLoginSuccess = (data) => {
    console.log("Logged in user:", data);

    if (data.role) {
      localStorage.setItem("role", data.role);
      setRole(data.role);
    }

    if (data.patientId) {
      localStorage.setItem(
        "patientId",
        data.patientId
      );
    }

    if (data.doctorId) {
      localStorage.setItem(
        "doctorId",
        data.doctorId
      );
    }

    if (data.username) {
      localStorage.setItem(
        "username",
        data.username
      );
    }

    if (data.doctorName) {
      localStorage.setItem(
        "doctorName",
        data.doctorName
      );
    }

    setShowLogin(false);

    if (data.role === "Doctor") {
      window.location.hash = "dashboard";
      setDoctorPage("dashboard");
    }
  };

  /* =========================================================
     DOCTOR LOGOUT
  ========================================================= */

  const logoutDoctor = () => {
    localStorage.removeItem("role");
    localStorage.removeItem("doctorId");
    localStorage.removeItem("doctorName");
    localStorage.removeItem("username");
    localStorage.removeItem("patientId");

    setRole(null);
    setShowLogin(false);

    window.location.hash = "";

    window.history.pushState({}, "", "/");
    setPublicPage("home");
  };

  /* =========================================================
     PATIENT
  ========================================================= */

  if (role === "Patient") {
    return <PatientDashboard />;
  }

  /* =========================================================
     ADMIN
  ========================================================= */

  if (role === "Admin") {
    return <AdminDashboard />;
  }

  /* =========================================================
     DOCTOR PORTAL
  ========================================================= */

  if (role === "Doctor") {
    return (
      <div className="doctor-portal-layout">

        {/* FIXED SIDEBAR */}

        <aside className="doctor-sidebar">

          <div className="doctor-sidebar-logo">

            <div className="hospital-logo">
              🏥
            </div>

            <div className="doctor-logo-text">
              <h2>MEDCARE</h2>
              <span>Hospital</span>
            </div>

          </div>

          <div className="doctor-sidebar-title">
            DOCTOR PORTAL
          </div>

          <nav className="doctor-sidebar-nav">

            <button
              type="button"
              className={
                doctorPage === "dashboard"
                  ? "doctor-nav-item active"
                  : "doctor-nav-item"
              }
              onClick={() =>
                navigateDoctor("dashboard")
              }
            >
              <span>🏠</span>
              <span>Dashboard</span>
            </button>

            <button
              type="button"
              className={
                doctorPage === "appointments"
                  ? "doctor-nav-item active"
                  : "doctor-nav-item"
              }
              onClick={() =>
                navigateDoctor("appointments")
              }
            >
              <span>📅</span>
              <span>Appointments</span>
            </button>

            <button
              type="button"
              className={
                doctorPage === "patients"
                  ? "doctor-nav-item active"
                  : "doctor-nav-item"
              }
              onClick={() =>
                navigateDoctor("patients")
              }
            >
              <span>👥</span>
              <span>My Patients</span>
            </button>

            <button
              type="button"
              className={
                doctorPage === "prescriptions"
                  ? "doctor-nav-item active"
                  : "doctor-nav-item"
              }
              onClick={() =>
                navigateDoctor("prescriptions")
              }
            >
              <span>💊</span>
              <span>Prescriptions</span>
            </button>

            <button
              type="button"
              className={
                doctorPage === "profile"
                  ? "doctor-nav-item active"
                  : "doctor-nav-item"
              }
              onClick={() =>
                navigateDoctor("profile")
              }
            >
              <span>👤</span>
              <span>My Profile</span>
            </button>

          </nav>

          <button
            type="button"
            className="doctor-logout-button"
            onClick={logoutDoctor}
          >
            <span>🚪</span>
            <span>Logout</span>
          </button>

        </aside>

        {/* MAIN WINDOW */}

        <main className="doctor-main-content">

          {doctorPage === "dashboard" && (
            <DoctorDashboard />
          )}

          {doctorPage === "appointments" && (
            <DoctorAppointments />
          )}

          {doctorPage === "patients" && (
            <DoctorPatients />
          )}

          {doctorPage === "prescriptions" && (
            <DoctorPrescriptions />
          )}

          {doctorPage === "profile" && (
            <DoctorProfile />
          )}

        </main>

      </div>
    );
  }

  /* =========================================================
     LOGIN
  ========================================================= */

  if (showLogin) {
    return (
      <Login
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  /* =========================================================
     PUBLIC NAVBAR
  ========================================================= */

  const PublicNavbar = () => (
    <nav className="navbar">

      <div
        className="logo"
        onClick={() =>
          navigatePublic("home")
        }
        style={{
          cursor: "pointer",
        }}
      >
        🏥
        <span>MedCare</span>
      </div>

      <div className="nav-links">

        {/* HOME */}

        <button
          type="button"
          className="login-btn"
          onClick={() =>
            navigatePublic("home")
          }
        >
          Home
        </button>

        {/* SERVICES */}

        <button
          type="button"
          className="login-btn"
          onClick={() =>
            navigatePublic("services")
          }
        >
          Services
        </button>

        {/* DOCTORS */}

        <button
          type="button"
          className="login-btn"
          onClick={() =>
            navigatePublic("doctors")
          }
        >
          Doctors
        </button>

        {/* ABOUT */}

        <button
          type="button"
          className="login-btn"
          onClick={() =>
            navigatePublic("about")
          }
        >
          About
        </button>

      </div>

      {/* SIGN IN */}

      <button
        type="button"
        className="login-btn"
        onClick={() =>
          setShowLogin(true)
        }
      >
        Sign In
      </button>

    </nav>
  );

  /* =========================================================
     HOME PAGE
     DO NOT CHANGE
  ========================================================= */

  if (publicPage === "home") {
    return (
      <div className="hospital-page">

        <PublicNavbar />

        <section className="hero">

          <div className="hero-content">

            <p className="small-title">
              WELCOME TO MEDCARE
            </p>

            <h1>
              Quality Healthcare
              <br />
              <span>
                Made Simple.
              </span>
            </h1>

            <p className="hero-text">
              Manage appointments, connect with doctors,
              access prescriptions and take control of
              your healthcare — all in one place.
            </p>

            <div className="hero-buttons">

              <button
                type="button"
                className="primary-btn"
                onClick={() =>
                  setShowLogin(true)
                }
              >
                Book an Appointment
              </button>

              <button
                type="button"
                className="secondary-btn"
                onClick={() =>
                  navigatePublic("doctors")
                }
              >
                Explore Doctors
              </button>

            </div>

          </div>

          <div className="hero-card">

            <div className="doctor-icon">
              👨‍⚕️
            </div>

            <h3>
              Professional Care
            </h3>

            <p>
              Connect with experienced doctors
              and manage your healthcare easily
              through the MEDCARE platform.
            </p>

            <div className="stats">

              <div>
                <strong>50+</strong>
                <small>Doctors</small>
              </div>

              <div>
                <strong>1K+</strong>
                <small>Patients</small>
              </div>

              <div>
                <strong>24/7</strong>
                <small>Support</small>
              </div>

            </div>

          </div>

        </section>

      </div>
    );
  }

  /* =========================================================
     SERVICES PAGE
     USE SERVICES.JSX
  ========================================================= */

  if (publicPage === "services") {
    return <Services />;
  }

  /* =========================================================
     DOCTORS PAGE
     USE DOCTORS.JSX
  ========================================================= */

  if (publicPage === "doctors") {
    return <Doctors />;
  }

  /* =========================================================
     ABOUT PAGE
     USE ABOUT.JSX
  ========================================================= */

  if (publicPage === "about") {
    return <About />;
  }

  return null;
}

export default App;