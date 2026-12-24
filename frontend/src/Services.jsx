import React from "react";
import "./Services.css";

function Services() {

  const navigate = (page) => {
    let path = "/";

    if (page === "services") path = "/services";
    if (page === "doctors") path = "/doctors";
    if (page === "about") path = "/about";

    window.history.pushState({}, "", path);

    // Tell App.jsx that the URL changed
    window.dispatchEvent(new PopStateEvent("popstate"));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const services = [
    {
      icon: "🚑",
      title: "Emergency & Critical Care",
      description:
        "Immediate medical care and critical support for urgent and life-threatening health conditions.",
      tag: "24/7 Emergency",
    },
    {
      icon: "🩺",
      title: "General Medicine",
      description:
        "Diagnosis and treatment for common illnesses, infections, and general health concerns.",
      tag: "Primary Care",
    },
    {
      icon: "❤️",
      title: "Cardiology & Heart Care",
      description:
        "Specialized healthcare services focused on heart health and cardiovascular conditions.",
      tag: "Heart Care",
    },
    {
      icon: "🧠",
      title: "Neurology",
      description:
        "Professional diagnosis and treatment for disorders affecting the brain, nerves, and nervous system.",
      tag: "Specialist Care",
    },
    {
      icon: "🦴",
      title: "Orthopedics",
      description:
        "Comprehensive treatment for bones, joints, muscles, injuries, and mobility-related conditions.",
      tag: "Bone & Joint",
    },
    {
      icon: "👶",
      title: "Pediatrics",
      description:
        "Dedicated healthcare services designed to support the health and development of children.",
      tag: "Child Care",
    },
    {
      icon: "🩸",
      title: "Diagnostics & Laboratory",
      description:
        "Reliable diagnostic services and laboratory testing to support accurate medical decisions.",
      tag: "Diagnostics",
    },
    {
      icon: "💊",
      title: "Pharmacy Services",
      description:
        "Convenient access to prescribed medicines and healthcare-related pharmaceutical support.",
      tag: "Medicines",
    },
  ];

  return (
    <div className="services-page">

      {/* ================= NAVBAR ================= */}

      <header className="services-navbar">

        <div
          className="services-logo"
          onClick={() => navigate("home")}
        >
          <div className="services-logo-icon">
            🏥
          </div>

          <div>
            <div className="services-logo-name">
              MEDCARE
            </div>

            <div className="services-logo-subtitle">
              Quality Healthcare Made Simple
            </div>
          </div>
        </div>

        <nav className="services-nav-links">

          <button
            onClick={() => navigate("home")}
            className="services-nav-button"
          >
            Home
          </button>

          <button
            onClick={() => navigate("services")}
            className="services-nav-button active"
          >
            Services
          </button>

          <button
            onClick={() => navigate("doctors")}
            className="services-nav-button"
          >
            Doctors
          </button>

          <button
            onClick={() => navigate("about")}
            className="services-nav-button"
          >
            About
          </button>

        </nav>

        <button
          className="services-signin"
          onClick={() => navigate("home")}
        >
          Sign In
          <span>→</span>
        </button>

      </header>

      {/* ================= HERO ================= */}

      <section className="services-hero">

        <div className="services-hero-left">

          <div className="services-eyebrow">
            <span></span>
            MEDCARE HEALTHCARE SERVICES
          </div>

          <h1>
            Complete Healthcare
            <br />
            <span>Under One Roof.</span>
          </h1>

          <p className="services-hero-description">
            From diagnosis and treatment to preventive care
            and rehabilitation, MEDCARE brings essential
            healthcare services together through one
            connected digital platform.
          </p>

          <div className="services-hero-buttons">

            <button
              className="services-primary-button"
              onClick={() => navigate("doctors")}
            >
              Find a Doctor
              <span>→</span>
            </button>

            <button
              className="services-secondary-button"
              onClick={() => navigate("home")}
            >
              Book an Appointment
            </button>

          </div>

          {/* STATS */}

          <div className="services-stats">

            <div className="services-stat">
              <strong>24/7</strong>
              <span>Healthcare Support</span>
            </div>

            <div className="services-stat-divider"></div>

            <div className="services-stat">
              <strong>8+</strong>
              <span>Medical Services</span>
            </div>

            <div className="services-stat-divider"></div>

            <div className="services-stat">
              <strong>100%</strong>
              <span>Patient Focused</span>
            </div>

          </div>

        </div>

        {/* ================= HERO VISUAL ================= */}

        <div className="services-hero-right">

          <div className="services-glow"></div>

          <div className="services-circle-large">
            <div className="services-doctor-symbol">
              🧑‍⚕️
            </div>
          </div>

          <div className="services-floating-card top-card">

            <div className="floating-icon">
              ❤️
            </div>

            <div>
              <strong>
                Patient First
              </strong>

              <small>
                Care you can trust
              </small>
            </div>

          </div>

          <div className="services-floating-card bottom-card">

            <div className="floating-check">
              ✓
            </div>

            <div>
              <strong>
                Quality Care
              </strong>

              <small>
                Professional healthcare
              </small>
            </div>

          </div>

        </div>

      </section>

      {/* ================= SERVICES SECTION ================= */}

      <section className="services-list-section">

        <div className="services-section-heading">

          <div>
            <p className="services-small-heading">
              MEDCARE SPECIALITIES
            </p>

            <h2>
              Healthcare Services
              <span> Designed Around You</span>
            </h2>

            <p>
              Explore our range of healthcare services
              designed to provide reliable, convenient,
              and patient-focused medical care.
            </p>
          </div>

          <div className="services-count">
            <strong>08</strong>
            <span>Medical Services</span>
          </div>

        </div>

        {/* ================= CARDS ================= */}

        <div className="services-grid">

          {services.map((service, index) => (

            <div
              className="service-card"
              key={index}
            >

              <div className="service-card-top">

                <div className="service-icon">
                  {service.icon}
                </div>

                <span className="service-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

              </div>

              <div className="service-card-content">

                <span className="service-tag">
                  {service.tag}
                </span>

                <h3>
                  {service.title}
                </h3>

                <p>
                  {service.description}
                </p>

              </div>

              <div className="service-card-footer">

                <span>
                  Learn More
                </span>

                <span className="service-arrow">
                  →
                </span>

              </div>

            </div>

          ))}

        </div>

      </section>

      {/* ================= BOTTOM CTA ================= */}

      <section className="services-cta">

        <div className="services-cta-content">

          <div className="cta-icon">
            🏥
          </div>

          <div>
            <p>
              YOUR HEALTH MATTERS
            </p>

            <h2>
              Get the care you deserve.
            </h2>

            <span>
              Connect with the right healthcare
              professional through MEDCARE.
            </span>
          </div>

        </div>

        <button
          onClick={() => navigate("doctors")}
        >
          Meet Our Doctors
          <span>→</span>
        </button>

      </section>

      {/* ================= FOOTER ================= */}

      <footer className="services-footer">

        <div>
          <strong>MEDCARE</strong>
          <span>
            Quality Healthcare Made Simple
          </span>
        </div>

        <p>
          © 2026 MEDCARE Hospital Management System
        </p>

      </footer>

    </div>
  );
}

export default Services;