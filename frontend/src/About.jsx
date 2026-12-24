import React from "react";
import "./About.css";

function About() {
  const goTo = (path) => {
    window.location.href = path;
  };

  return (
    <div className="about-page">

      {/* ================= HEADER ================= */}
      <header className="about-header">

        <div className="about-logo" onClick={() => goTo("/")}>
          <div className="logo-icon">✚</div>
          <div>
            <h2>MedCare</h2>
            <span>Your Health, Our Priority</span>
          </div>
        </div>

        <nav className="about-navbar">
          <button onClick={() => goTo("/")}>Home</button>
          <button onClick={() => goTo("/services")}>Services</button>
          <button onClick={() => goTo("/doctors")}>Doctors</button>
          <button className="active" onClick={() => goTo("/about")}>
            About
          </button>
        </nav>

        <button
          className="about-signin"
          onClick={() => goTo("/login")}
        >
          👤 Sign In
        </button>

      </header>


      {/* ================= HERO SECTION ================= */}
      <section className="about-hero">

        <div className="hero-left">

          <div className="small-title">
            ABOUT US
            <span></span>
          </div>

          <h1>
            Your Health,
            <br />
            <span>Our Commitment</span>
          </h1>

          <p>
            MEDCARE is a modern hospital management platform designed to
            bridge the gap between patients, doctors, and healthcare
            administrators. Our goal is to make healthcare simple,
            accessible, and efficient for everyone.
          </p>

          <div className="hero-stat-container">

            <div className="hero-stat">
              <strong>1K+</strong>
              <span>Happy Patients</span>
            </div>

            <div className="hero-stat">
              <strong>50+</strong>
              <span>Expert Doctors</span>
            </div>

            <div className="hero-stat">
              <strong>10+</strong>
              <span>Departments</span>
            </div>

            <div className="hero-stat">
              <strong>24/7</strong>
              <span>Medical Support</span>
            </div>

          </div>

        </div>


        <div className="hero-right">

          <div className="hospital-card">

            <div className="hospital-building">
              🏥
            </div>

            <h2>MedCare Hospital</h2>

            <p>
              Professional healthcare services powered by
              technology and compassionate medical professionals.
            </p>

            <div className="hospital-badge">
              ❤️ Caring People
            </div>

          </div>

        </div>

      </section>


      {/* ================= MISSION / VISION / VALUES ================= */}
      <section className="about-cards">

        <div className="about-info-card mission-card">
          <div className="info-icon">🎯</div>

          <h3>Our Mission</h3>

          <div className="blue-line"></div>

          <p>
            To provide accessible, affordable, and high-quality
            healthcare using technology and a patient-first approach.
          </p>
        </div>


        <div className="about-info-card vision-card">
          <div className="info-icon">👁️</div>

          <h3>Our Vision</h3>

          <div className="green-line"></div>

          <p>
            To be a trusted healthcare platform that empowers
            healthier communities and a brighter tomorrow for all.
          </p>
        </div>


        <div className="about-info-card values-card">
          <div className="info-icon">💗</div>

          <h3>Our Values</h3>

          <div className="pink-line"></div>

          <ul>
            <li>Compassion</li>
            <li>Integrity</li>
            <li>Excellence</li>
            <li>Innovation</li>
            <li>Patient-Centered Care</li>
          </ul>
        </div>


        <div className="about-info-card commitment-card">
          <div className="info-icon">⭐</div>

          <h3>Our Commitment</h3>

          <div className="purple-line"></div>

          <p>
            We are committed to leveraging technology,
            experienced professionals, and efficient management
            to improve lives and make quality healthcare available
            to everyone.
          </p>
        </div>


        <div className="care-image-card">
          <div className="heart-image">
            ❤️
          </div>

          <div className="care-text">
            <h3>People Care</h3>
            <p>
              Technology
              <br />
              A Healthier
              <br />
              Tomorrow
            </p>
          </div>
        </div>

      </section>


      {/* ================= HOSPITAL INFORMATION ================= */}
      <section className="hospital-information">

        <div className="section-heading">
          <span>🏥</span>
          <h2>Hospital Information</h2>
          <div></div>
        </div>


        <div className="hospital-details">

          {/* LOCATION */}
          <div className="contact-item">

            <div className="contact-icon location-icon">
              📍
            </div>

            <div>
              <h3>Location</h3>

              <a
                href="https://www.google.com/maps/search/?api=1&query=Bhubaneswar%2C%20Odisha%2C%20India"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link"
              >
                Bhubaneswar,
                <br />
                Odisha, India
              </a>
            </div>

          </div>


          {/* EMAIL */}
          <div className="contact-item">

            <div className="contact-icon email-icon">
              ✉️
            </div>

            <div>
              <h3>Email Address</h3>

              <a
                href="mailto:supportmedcarehospital@gmail.com"
                className="contact-link"
              >
                supportmedcarehospital@gmail.com
              </a>
            </div>

          </div>


          {/* PHONE */}
          <div className="contact-item">

            <div className="contact-icon phone-icon">
              📞
            </div>

            <div>
              <h3>Phone Number</h3>

              <a
                href="tel:+919876543210"
                className="contact-link"
              >
                +91 98765 43210
              </a>
            </div>

          </div>


          {/* WORKING HOURS */}
          <div className="contact-item">

            <div className="contact-icon time-icon">
              🕐
            </div>

            <div>
              <h3>Working Hours</h3>

              <p className="contact-text">
                24 × 7
                <br />
                Emergency Support
              </p>
            </div>

          </div>

        </div>

      </section>


      {/* ================= DEVELOPER + CTA ================= */}
      <section className="developer-section">

        {/* DEVELOPER */}
        <div className="developer-card">

          <div className="developer-photo">
            👨‍💻
          </div>

          <div className="developer-content">

            <span className="developer-label">
              Developed By
            </span>

            <h2>Ratan Raushan</h2>

            <p>
              B.Tech Computer Science &amp; Engineering
            </p>

            <a
              href="https://www.linkedin.com/in/ratanraushan1"
              target="_blank"
              rel="noopener noreferrer"
              className="linkedin-link"
            >
              <span className="linkedin-icon">in</span>
              LinkedIn Profile
              <span className="linkedin-url">
                — www.linkedin.com/in/ratanraushan1
              </span>
            </a>

            <em>
              "Turning Ideas into Real Solutions"
            </em>

          </div>

        </div>


        {/* CALL TO ACTION */}
        <div className="appointment-card">

          <div>
            <h2>
              Together for
              <br />
              a Healthier Tomorrow
            </h2>

            <p>
              Join the patients who trust MEDCARE
              for their healthcare needs.
            </p>

            <button
              onClick={() => goTo("/appointment")}
            >
              Book an Appointment
              <span>→</span>
            </button>
          </div>

        </div>

      </section>


      {/* ================= FOOTER ================= */}
      <footer className="about-footer">

        <div className="footer-brand">

          <div className="footer-logo-icon">
            ✚
          </div>

          <div>
            <h2>MedCare</h2>
            <p>Your Health, Our Priority</p>
          </div>

        </div>


        <div className="footer-navigation">

          <button onClick={() => goTo("/")}>
            Home
          </button>

          <button onClick={() => goTo("/services")}>
            Services
          </button>

          <button onClick={() => goTo("/doctors")}>
            Doctors
          </button>

          <button onClick={() => goTo("/about")}>
            About
          </button>

        </div>


        <div className="footer-social">

          <a
            href="https://www.linkedin.com/in/ratanraushan1"
            target="_blank"
            rel="noopener noreferrer"
          >
            in
          </a>

          <a
            href="mailto:supportmedcarehospital@gmail.com"
            aria-label="Email"
          >
            ✉
          </a>

          <a
            href="tel:+919876543210"
            aria-label="Phone"
          >
            ☎
          </a>

        </div>


        <div className="footer-copy">
          <p>© 2026 MEDCARE. All rights reserved.</p>
          <p>
            Developed by <strong>Ratan Raushan</strong> 💙
          </p>
        </div>

      </footer>

    </div>
  );
}

export default About;