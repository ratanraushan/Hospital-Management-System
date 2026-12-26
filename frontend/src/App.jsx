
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

        const API_BASE_URL = import.meta.env.DEV
          ? "http://localhost:8080"
          : "https://hospital-management-system-production-e9d93f53.up.railway.app";

        const response = await fetch(
          `${API_BASE_URL}/api/doctors/public`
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
     ENHANCED PUBLIC LANDING PAGE
  ========================================================= */

  if (publicPage === "home") {
    return (
      <div className="hospital-page">

        <PublicNavbar />

        {/* HERO SECTION */}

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

        {/* PLATFORM FEATURES */}

        <section
          className="home-features"
          aria-labelledby="home-features-title"
        >
          <div className="home-section-heading">
            <p className="home-eyebrow">
              YOUR HEALTHCARE, ORGANIZED
            </p>

            <h2 id="home-features-title">
              Everything you need for better healthcare
            </h2>

            <p>
              Manage the key steps of your care journey
              through one convenient platform.
            </p>
          </div>

          <div className="home-feature-grid">

            <article className="home-feature-card">
              <div className="home-feature-icon">📅</div>
              <h3>Easy Appointment Booking</h3>
              <p>
                Share your concern, choose a preferred
                date and time, and submit your appointment
                request online.
              </p>
            </article>

            <article className="home-feature-card">
              <div className="home-feature-icon">👩‍⚕️</div>
              <h3>Doctor Coordination</h3>
              <p>
                Our appointment workflow helps the admin
                team review requests and assign an
                appropriate doctor.
              </p>
            </article>

            <article className="home-feature-card">
              <div className="home-feature-icon">📋</div>
              <h3>Digital Prescriptions</h3>
              <p>
                View and download prescriptions saved
                by your doctor after your consultation.
              </p>
            </article>

            <article className="home-feature-card">
              <div className="home-feature-icon">🔒</div>
              <h3>Personal Health Access</h3>
              <p>
                Access your appointment and prescription
                information through your patient dashboard.
              </p>
            </article>

          </div>
        </section>

        {/* HOW MEDCARE WORKS */}

        <section
          className="home-how-it-works"
          aria-labelledby="home-process-title"
        >
          <div className="home-section-heading">
            <p className="home-eyebrow">
              A SIMPLE CARE JOURNEY
            </p>

            <h2 id="home-process-title">
              How MEDCARE works
            </h2>

            <p>
              From your first request to your digital
              prescription, each step has a clear place.
            </p>
          </div>

          <div className="home-process-grid">

            <article className="home-process-card">
              <span className="home-step-number">01</span>
              <div className="home-feature-icon">🧑</div>
              <h3>Book an appointment</h3>
              <p>
                Sign in as a patient, describe your concern,
                and select your preferred appointment date
                and time.
              </p>
            </article>

            <article className="home-process-card">
              <span className="home-step-number">02</span>
              <div className="home-feature-icon">🗂️</div>
              <h3>Admin reviews your request</h3>
              <p>
                The admin team reviews the request,
                selects the department and doctor,
                and confirms the appointment.
              </p>
            </article>

            <article className="home-process-card">
              <span className="home-step-number">03</span>
              <div className="home-feature-icon">🩺</div>
              <h3>Consult and access prescriptions</h3>
              <p>
                Meet your assigned doctor and access
                the prescription once it has been saved
                to your patient account.
              </p>
            </article>

          </div>
        </section>

        {/* WHY CHOOSE MEDCARE */}

        <section className="home-why-medcare">

          <div
            className="home-why-illustration"
            aria-hidden="true"
          >
            🏥
          </div>

          <div className="home-why-copy">

            <p className="home-eyebrow">
              CARE MADE MORE CONVENIENT
            </p>

            <h2>
              Why choose MEDCARE?
            </h2>

            <p>
              MEDCARE brings appointment coordination,
              doctor access and digital prescriptions
              together in one easy-to-use hospital
              management platform.
            </p>

            <ul>
              <li>
                <span>✓</span>
                Convenient online appointment requests
              </li>

              <li>
                <span>✓</span>
                Clear appointment coordination
              </li>

              <li>
                <span>✓</span>
                Patient access to saved prescriptions
              </li>

              <li>
                <span>✓</span>
                Dedicated experiences for patients,
                doctors and administrators
              </li>
            </ul>

            <button
              type="button"
              className="primary-btn"
              onClick={() => setShowLogin(true)}
            >
              Get Started
            </button>

          </div>
        </section>

        {/* =========================================
            FUTURE DEVELOPMENT ROADMAP
        ========================================= */}

        <section className="home-roadmap">

          <div className="home-section-heading">

            <p className="home-eyebrow">
              WHAT'S COMING NEXT
            </p>

            <h2>
              MEDCARE Future Development Scope
            </h2>

            <p>
              Our development roadmap includes new
              healthcare services, intelligent features
              and improved hospital administration to
              make MEDCARE a more comprehensive platform.
            </p>

          </div>

          <div className="home-roadmap-grid">

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">🤖</div>
              <div className="home-roadmap-status">Planned</div>
              <h3>AI Healthcare Assistant</h3>
              <p>
                An intelligent assistant to help users
                navigate healthcare information and
                platform services.
              </p>
            </article>

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">🎥</div>
              <div className="home-roadmap-status">Planned</div>
              <h3>Video Consultation</h3>
              <p>
                Remote consultations between patients
                and doctors through video communication.
              </p>
            </article>

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">💊</div>
              <div className="home-roadmap-status">Planned</div>
              <h3>Medicine Reminders</h3>
              <p>
                Medication schedules and reminders to
                help patients follow their prescribed
                treatment.
              </p>
            </article>

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">📁</div>
              <div className="home-roadmap-status">Planned</div>
              <h3>Electronic Health Records</h3>
              <p>
                Centralized access to patient healthcare
                records and medical history.
              </p>
            </article>

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">🧪</div>
              <div className="home-roadmap-status">Planned</div>
              <h3>Online Lab Reports</h3>
              <p>
                Digital laboratory report access through
                the patient dashboard.
              </p>
            </article>

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">🚨</div>
              <div className="home-roadmap-status">Planned</div>
              <h3>Emergency Assistance</h3>
              <p>
                Emergency support and assistance
                request management.
              </p>
            </article>

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">💵</div>
              <div className="home-roadmap-status">Planned</div>
              <h3>Reception & Cash Payments</h3>
              <p>
                Reception staff can record cash payments
                and coordinate doctor assignments through
                the admin workflow.
              </p>
            </article>

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">🔄</div>
              <div className="home-roadmap-status">Planned</div>
              <h3>Patient Transfer Requests</h3>
              <p>
                Department transfer requests with
                additional payment handling where
                applicable.
              </p>
            </article>

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">🚑</div>
              <div className="home-roadmap-status">Planned</div>
              <h3>Ambulance Requests</h3>
              <p>
                Allow patients or authorized users to
                submit ambulance assistance requests.
              </p>
            </article>

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">💳</div>
              <div className="home-roadmap-status">Planned</div>
              <h3>Medicine Cash & Online Payments</h3>
              <p>
                Support cash and online payment options
                for medicine purchases.
              </p>
            </article>

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">🧑‍⚕️</div>
              <div className="home-roadmap-status">Planned</div>
              <h3>Pharmacist Portal</h3>
              <p>
                Dedicated pharmacist login, medicine
                billing and downloadable PDF bills.
              </p>
            </article>

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">🌐</div>
              <div className="home-roadmap-status">Optional</div>
              <h3>AI Language Translator</h3>
              <p>
                AI-assisted language translation to
                improve communication between patients
                and healthcare staff.
              </p>
            </article>

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">🧠</div>
              <div className="home-roadmap-status">Optional</div>
              <h3>AI Medicine Suggestions</h3>
              <p>
                Explore AI-assisted medicine information
                and suggestions with qualified doctor
                review.
              </p>
            </article>

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">🛏️</div>
              <div className="home-roadmap-status">Planned</div>
              <h3>Patient Admission & Live Bed Status</h3>
              <p>
                Patient admission management with
                real-time hospital bed availability
                tracking.
              </p>
            </article>

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">💼</div>
              <div className="home-roadmap-status">Planned</div>
              <h3>Employee Salary Management</h3>
              <p>
                Salary management for doctors,
                receptionists and pharmacists.
              </p>
            </article>

            <article className="home-roadmap-card">
              <div className="home-roadmap-icon">📊</div>
              <div className="home-roadmap-status">Planned</div>
              <h3>Employee Attendance Management</h3>
              <p>
                Admin attendance monitoring and
                exportable employee attendance reports.
              </p>
            </article>

          </div>
        </section>

        {/* =========================================
            ONGOING DEVELOPMENT
        ========================================= */}

        <section className="home-development">

          <div className="home-development-content">

            <p className="home-eyebrow">
              OUR DEVELOPMENT JOURNEY
            </p>

            <h2>
              Built Today. Improving for Tomorrow.
            </h2>

            <p>
              MEDCARE is an evolving full-stack hospital
              management project. Development continues
              with a focus on better usability, responsive
              design, reliable functionality, security
              and new healthcare features.
            </p>

            <div className="home-development-points">

              <div>
                <span>✓</span>
                Continuous feature development
              </div>

              <div>
                <span>✓</span>
                User interface and mobile experience improvements
              </div>

              <div>
                <span>✓</span>
                Backend functionality and API improvements
              </div>

              <div>
                <span>✓</span>
                Testing, bug fixing and maintenance
              </div>

            </div>

            <div className="home-development-note">
              <span className="home-live-dot"></span>
              Project status: Ongoing Development
            </div>

          </div>

          <div className="home-development-visual">

            <div className="home-development-symbol">
              ⚙️
            </div>

            <h3>
              Always Evolving
            </h3>

            <p>
              New ideas, improvements and features
              are part of the MEDCARE development
              journey.
            </p>

            <div className="home-development-tags">
              <span>React</span>
              <span>Spring Boot</span>
              <span>MySQL</span>
              <span>Full Stack</span>
            </div>

          </div>

        </section>

        {/* FOOTER */}

        <footer className="home-footer">

          <div>
            <h2>🏥 MEDCARE</h2>
            <p>
              Bringing your healthcare journey together
              in one place.
            </p>
          </div>

          <div className="home-footer-contact">
            <strong>Explore MEDCARE</strong>

            <button
              type="button"
              onClick={() => navigatePublic("services")}
            >
              Our Services
            </button>

            <button
              type="button"
              onClick={() => navigatePublic("doctors")}
            >
              Explore Doctors
            </button>

            <button
              type="button"
              onClick={() => navigatePublic("about")}
            >
              About Us
            </button>
          </div>

          <p className="home-footer-bottom">
            © {new Date().getFullYear()} MEDCARE.
            All rights reserved.
          </p>

        </footer>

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
