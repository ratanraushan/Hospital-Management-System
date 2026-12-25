import { useEffect, useState } from "react";
import "./Doctors.css";

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const response = await fetch(
          "http://https://hospital-management-system-production-e9d93f53.up.railway.app/api/doctors"
        );

        if (!response.ok) {
          throw new Error("Failed to load doctors");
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
      } catch (err) {
        console.error(err);
        setError(
          "Unable to load doctors from the MEDCARE database."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDoctors();
  }, []);

  return (
    <div className="doctors-page">

      {/* ================= NAVBAR ================= */}

      <nav className="doctors-navbar">

        <a href="/" className="doctors-brand">
          <div className="brand-icon">🏥</div>

          <div className="brand-text">
            <strong>MEDCARE</strong>
            <small>Quality Healthcare Made Simple.</small>
          </div>
        </a>

        <div className="doctors-nav-links">
          <a href="/">Home</a>

          <a href="/services">
            Services
          </a>

          <a
            href="/doctors"
            className="active"
          >
            Doctors
          </a>

          <a href="/about">
            About
          </a>
        </div>

        <a href="/login" className="nav-signin">
          Sign In
        </a>

      </nav>


      {/* ================= HERO ================= */}

      <section className="doctors-hero">

        <div className="hero-content">

          <div className="hero-label">
            <span></span>
            OUR MEDICAL TEAM
          </div>

          <h1>
            Meet Our
            <br />
            <span>Doctors</span>
          </h1>

          <p>
            Experienced and dedicated healthcare
            professionals committed to providing
            compassionate, reliable and
            patient-focused care.
          </p>

          <div className="hero-stats">

            <div className="hero-stat">
              <div className="stat-icon">👨‍⚕️</div>
              <div>
                <strong>{doctors.length}+</strong>
                <span>Registered Doctors</span>
              </div>
            </div>

            <div className="hero-stat">
              <div className="stat-icon">🩺</div>
              <div>
                <strong>24/7</strong>
                <span>Healthcare Support</span>
              </div>
            </div>

            <div className="hero-stat">
              <div className="stat-icon">❤️</div>
              <div>
                <strong>100%</strong>
                <span>Patient Focused</span>
              </div>
            </div>

          </div>

        </div>

        <div className="hero-visual">

          <div className="hero-circle">
            <span>👩‍⚕️</span>
          </div>

          <div className="hero-floating-card">
            <span className="heart-icon">♡</span>
            <div>
              <strong>Professional Care</strong>
              <small>
                Your health is our priority
              </small>
            </div>
          </div>

        </div>

      </section>


      {/* ================= SECTION TITLE ================= */}

      <section className="doctor-section-heading">

        <div>
          <span className="section-mini-title">
            MEDCARE SPECIALISTS
          </span>

          <h2>
            Find the Right Doctor
            <span> for Your Care</span>
          </h2>

          <p>
            Meet our qualified medical professionals
            who are dedicated to your health and
            well-being.
          </p>
        </div>

        <div className="doctor-count">
          <strong>{doctors.length}</strong>
          <span>Doctors Available</span>
        </div>

      </section>


      {/* ================= DOCTORS ================= */}

      <section className="doctors-content">

        {loading && (
          <div className="doctor-page-status">
            <div className="status-icon">👨‍⚕️</div>

            <h3>Loading Doctors...</h3>

            <p>
              Please wait while we load doctors
              from the MEDCARE database.
            </p>
          </div>
        )}


        {!loading && error && (
          <div className="doctor-page-status error">

            <div className="status-icon">⚠️</div>

            <h3>Unable to Load Doctors</h3>

            <p>{error}</p>

          </div>
        )}


        {!loading &&
          !error &&
          doctors.length === 0 && (
            <div className="doctor-page-status">

              <div className="status-icon">
                👨‍⚕️
              </div>

              <h3>No Doctors Available</h3>

              <p>
                No doctor records are currently
                available.
              </p>

            </div>
          )}


        {!loading &&
          !error &&
          doctors.length > 0 && (

            <div className="doctors-professional-grid">

              {doctors.map((doctor, index) => {

                const doctorName =
                  doctor.name ||
                  doctor.doctorName ||
                  "Doctor";

                const specialization =
                  doctor.specialization ||
                  doctor.department ||
                  "Medical Specialist";

                const qualification =
                  doctor.qualification ||
                  "Medical Professional";

                const experience =
                  doctor.experience ||
                  "Experienced Professional";

                const initials = doctorName
                  .replace("DR.", "")
                  .replace("Dr.", "")
                  .trim()
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((word) => word[0])
                  .join("")
                  .toUpperCase();

                return (
                  <article
                    className="professional-doctor-card"
                    key={
                      doctor.doctorId ||
                      doctor.id ||
                      index
                    }
                  >

                    {/* CARD HEADER */}

                    <div className="doctor-card-header">

                      <div className="doctor-avatar">
                        {initials || "DR"}
                      </div>

                      <div className="doctor-availability">
                        <span></span>
                        Available
                      </div>

                    </div>


                    {/* CARD BODY */}

                    <div className="doctor-card-body">

                      <h2>
                        {doctorName}
                      </h2>

                      <div className="doctor-specialization">
                        {specialization}
                      </div>


                      <div className="doctor-details">

                        <div className="doctor-detail">
                          <span className="detail-icon">
                            🎓
                          </span>

                          <div>
                            <small>
                              Qualification
                            </small>

                            <strong>
                              {qualification}
                            </strong>
                          </div>
                        </div>


                        <div className="doctor-detail">
                          <span className="detail-icon">
                            💼
                          </span>

                          <div>
                            <small>
                              Experience
                            </small>

                            <strong>
                              {experience}
                            </strong>
                          </div>
                        </div>


                        {doctor.email && (
                          <div className="doctor-detail">
                            <span className="detail-icon">
                              ✉️
                            </span>

                            <div>
                              <small>
                                Email
                              </small>

                              <strong className="detail-email">
                                {doctor.email}
                              </strong>
                            </div>
                          </div>
                        )}


                        {doctor.phone && (
                          <div className="doctor-detail">
                            <span className="detail-icon">
                              📞
                            </span>

                            <div>
                              <small>
                                Contact
                              </small>

                              <strong>
                                {doctor.phone}
                              </strong>
                            </div>
                          </div>
                        )}


                        {doctor.contactNumber && (
                          <div className="doctor-detail">
                            <span className="detail-icon">
                              📞
                            </span>

                            <div>
                              <small>
                                Contact
                              </small>

                              <strong>
                                {doctor.contactNumber}
                              </strong>
                            </div>
                          </div>
                        )}

                      </div>

                    </div>


                    {/* CARD FOOTER */}

                    <div className="doctor-card-footer">

                      <div className="doctor-status-text">
                        <span></span>
                        MEDCARE Specialist
                      </div>

                      <a
                        href="/book-appointment"
                        className="doctor-book-button"
                      >
                        Book Appointment
                        <span>→</span>
                      </a>

                    </div>

                  </article>
                );
              })}

            </div>

          )}

      </section>


      {/* ================= CTA ================= */}

      <section className="doctor-cta">

        <div className="cta-icon">
          👥
        </div>

        <div className="cta-content">

          <span>
            YOUR HEALTH MATTERS
          </span>

          <h2>
            Ready to Take Care of Your Health?
          </h2>

          <p>
            Connect with our medical professionals
            and take the next step toward better
            healthcare.
          </p>

        </div>

        <a
          href="/book-appointment"
          className="cta-button"
        >
          Book an Appointment
          <span>→</span>
        </a>

      </section>


      {/* ================= FOOTER ================= */}

      <footer className="doctors-footer">

        <div className="footer-brand">

          <div className="footer-logo">
            🏥
          </div>

          <div>
            <strong>MEDCARE</strong>

            <span>
              Quality Healthcare Made Simple.
            </span>
          </div>

        </div>

        <div className="footer-links">

          <a href="/">Home</a>
          <a href="/services">Services</a>
          <a href="/doctors">Doctors</a>
          <a href="/about">About</a>

        </div>

        <div className="footer-copy">
          © 2026 MEDCARE Hospital Management System
        </div>

      </footer>

    </div>
  );
}

export default Doctors;