
import React, { useEffect, useMemo, useState } from "react";
import "./DoctorDashboard.css";

const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const doctorId = localStorage.getItem("doctorId");

  const doctorName =
    localStorage.getItem("doctorName") ||
    localStorage.getItem("username") ||
    "Doctor";

  // NAVIGATION
  const navigateTo = (page) => {
    window.location.hash = page;
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("doctorId");
    localStorage.removeItem("doctorName");
    localStorage.removeItem("username");
    localStorage.removeItem("token");

    window.location.hash = "login";
  };

  // TODAY'S DATE: DD-MM-YYYY
  const today = useMemo(() => {
    const date = new Date();

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  }, []);

  // NORMALIZE DATE
  // Supports both YYYY-MM-DD and DD-MM-YYYY
  const normalizeDate = (value) => {
    if (!value) return "";

    const parts = String(value).trim().split("-");

    if (parts.length !== 3) return "";

    if (parts[0].length === 4) {
      return `${parts[2].padStart(2, "0")}-${parts[1].padStart(2, "0")}-${parts[0]}`;
    }

    return `${parts[0].padStart(2, "0")}-${parts[1].padStart(2, "0")}-${parts[2]}`;
  };

  // LOAD APPOINTMENTS AND PATIENT DETAILS
  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      if (!doctorId) {
        throw new Error("Doctor ID not found. Please login again.");
      }

      // GET SAVED JWT TOKEN
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Authentication token not found. Please login again.");
      }

      // FETCH DOCTOR APPOINTMENTS WITH JWT AUTHORIZATION
      const response = await fetch(
        `https://hospital-management-system-production-e9d93f53.up.railway.app/api/appointments/doctor/${encodeURIComponent(
          doctorId
        )}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load doctor appointments.");
      }

      const data = await response.json();

      // NEWEST APPOINTMENT FIRST
      const sortedAppointments = Array.isArray(data)
        ? [...data].sort(
            (a, b) => Number(b.id) - Number(a.id)
          )
        : [];

      // FETCH PATIENT INFORMATION
      const appointmentsWithPatients = await Promise.all(
        sortedAppointments.map(async (appointment) => {
          try {
            if (!appointment.patientId) {
              return {
                ...appointment,
                patientDetails: null
              };
            }

            // FETCH PATIENT DETAILS WITH JWT AUTHORIZATION
            const patientResponse = await fetch(
              `https://hospital-management-system-production-e9d93f53.up.railway.app/api/patients/patient/${encodeURIComponent(
                appointment.patientId
              )}`,
              {
                headers: {
                  Authorization: `Bearer ${token}`
                }
              }
            );

            if (!patientResponse.ok) {
              return {
                ...appointment,
                patientDetails: null
              };
            }

            const patient = await patientResponse.json();

            return {
              ...appointment,
              patientDetails: patient
            };

          } catch (patientError) {
            console.error(
              "Unable to load patient details:",
              patientError
            );

            return {
              ...appointment,
              patientDetails: null
            };
          }
        })
      );

      setAppointments(appointmentsWithPatients);

    } catch (err) {
      console.error("Doctor dashboard error:", err);

      setError(
        err.message || "Unable to load dashboard."
      );

    } finally {
      setLoading(false);
    }
  };

  // LOAD WHEN DASHBOARD OPENS
  useEffect(() => {
    loadAppointments();
  }, []);

  // TODAY'S APPOINTMENTS
  const todaysAppointments = useMemo(() => {
    return appointments
      .filter((appointment) => {
        return (
          normalizeDate(appointment.appointmentDate) === today
        );
      })
      .sort((a, b) => Number(b.id) - Number(a.id));
  }, [appointments, today]);

  // TOTAL UNIQUE PATIENTS
  const totalPatients = useMemo(() => {
    const patientIds = appointments
      .map((appointment) => appointment.patientId)
      .filter(Boolean);

    return new Set(patientIds).size;
  }, [appointments]);

  // PENDING APPOINTMENTS
  const pendingAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const status = String(
        appointment.status || ""
      ).toLowerCase();

      return status === "pending" || status === "confirmed";
    }).length;
  }, [appointments]);

  // COMPLETED TODAY
  const completedToday = useMemo(() => {
    return appointments.filter((appointment) => {
      const status = String(
        appointment.status || ""
      ).toLowerCase();

      return (
        normalizeDate(appointment.appointmentDate) === today &&
        status === "completed"
      );
    }).length;
  }, [appointments, today]);

  // SIDEBAR
  const DoctorSidebar = () => (
    <aside className="doctor-sidebar">

      <div className="doctor-sidebar-logo">
        <div className="doctor-logo-icon">🏥</div>

        <div>
          <h2>MEDCARE</h2>
          <span>Hospital</span>
        </div>
      </div>

      <div className="doctor-sidebar-section-title">
        DOCTOR PORTAL
      </div>

      <nav className="doctor-sidebar-nav">

        <button
          type="button"
          className="doctor-nav-item active"
          onClick={() => navigateTo("doctor-dashboard")}
        >
          <span className="doctor-nav-icon">🏠</span>
          <span>Dashboard</span>
        </button>

        <button
          type="button"
          className="doctor-nav-item"
          onClick={() => navigateTo("appointments")}
        >
          <span className="doctor-nav-icon">📅</span>
          <span>Appointments</span>
        </button>

        <button
          type="button"
          className="doctor-nav-item"
          onClick={() => navigateTo("patients")}
        >
          <span className="doctor-nav-icon">👥</span>
          <span>My Patients</span>
        </button>

        <button
          type="button"
          className="doctor-nav-item"
          onClick={() => navigateTo("prescriptions")}
        >
          <span className="doctor-nav-icon">💊</span>
          <span>Prescriptions</span>
        </button>

        <button
          type="button"
          className="doctor-nav-item"
          onClick={() => navigateTo("doctor-profile")}
        >
          <span className="doctor-nav-icon">👤</span>
          <span>My Profile</span>
        </button>

      </nav>

      <div className="doctor-sidebar-bottom">
        <button
          type="button"
          className="doctor-logout-button"
          onClick={handleLogout}
        >
          <span className="doctor-nav-icon">🚪</span>
          <span>Logout</span>
        </button>
      </div>

    </aside>
  );

  // LOADING
  if (loading) {
    return (
      <div className="doctor-page-layout">

        <DoctorSidebar />

        <main className="doctor-dashboard-container">
          <div className="doctor-dashboard-content">

            <div className="doctor-dashboard-loading">
              <div className="loading-spinner">⏳</div>

              <h2>Loading dashboard...</h2>
              <p>Please wait.</p>
            </div>

          </div>
        </main>

      </div>
    );
  }

  // ERROR
  if (error) {
    return (
      <div className="doctor-page-layout">

        <DoctorSidebar />

        <main className="doctor-dashboard-container">
          <div className="doctor-dashboard-content">

            <div className="doctor-dashboard-error">
              <div className="error-icon">⚠️</div>

              <h2>Unable to load dashboard</h2>
              <p>{error}</p>

              <button
                type="button"
                className="retry-button"
                onClick={loadAppointments}
              >
                Retry
              </button>
            </div>

          </div>
        </main>

      </div>
    );
  }

  // MAIN DASHBOARD
  return (
    <div className="doctor-page-layout">

      <DoctorSidebar />

      <main className="doctor-dashboard-container">

        <div className="doctor-dashboard-content">

          {/* HEADER */}
          <header className="doctor-dashboard-header">

            <div>
              <p className="dashboard-eyebrow">
                MEDCARE DOCTOR PORTAL
              </p>

              <h1>Doctor Dashboard</h1>
            </div>

            <div className="doctor-profile-summary">

              <div className="doctor-avatar">👨‍⚕️</div>

              <div>
                <strong>{doctorName}</strong>

                <span>
                  Doctor ID: {doctorId || "N/A"}
                </span>
              </div>

            </div>

          </header>

          {/* WELCOME */}
          <section className="doctor-welcome-banner">

            <div>
              <p>WELCOME BACK</p>

              <h2>Hello, {doctorName}</h2>

              <span>
                Manage your appointments,
                patients and prescriptions
                from one place.
              </span>
            </div>

            <div className="welcome-doctor-icon">
              👨‍⚕️
            </div>

          </section>

          {/* STATISTICS */}
          <section className="doctor-statistics">

            <div className="doctor-stat-card">

              <div className="stat-icon">📅</div>

              <div>
                <span>Today's Appointments</span>
                <strong>{todaysAppointments.length}</strong>
              </div>

            </div>

            <div className="doctor-stat-card">

              <div className="stat-icon">👥</div>

              <div>
                <span>Total Patients</span>
                <strong>{totalPatients}</strong>
              </div>

            </div>

            <div className="doctor-stat-card">

              <div className="stat-icon">⏳</div>

              <div>
                <span>Pending Appointments</span>
                <strong>{pendingAppointments}</strong>
              </div>

            </div>

            <div className="doctor-stat-card">

              <div className="stat-icon">✅</div>

              <div>
                <span>Completed Today</span>
                <strong>{completedToday}</strong>
              </div>

            </div>

          </section>

          {/* TODAY'S APPOINTMENTS */}
          <section className="todays-appointments-section">

            <div className="section-header">

              <div>
                <h2>Today's Appointments</h2>

                <p>
                  Appointments scheduled for today.
                </p>
              </div>

              <button
                type="button"
                className="refresh-button"
                onClick={loadAppointments}
              >
                ↻ Refresh
              </button>

            </div>

            {todaysAppointments.length === 0 ? (

              <div className="no-todays-appointments">

                <div className="empty-icon">📅</div>

                <h3>No Appointments Today</h3>

                <p>
                  You currently have no appointments
                  scheduled for today.
                </p>

              </div>

            ) : (

              <div className="todays-appointments-list">

                {todaysAppointments.map((appointment) => {

                  const status =
                    appointment.status || "Pending";

                  const normalizedStatus =
                    String(status).toLowerCase();

                  const patient =
                    appointment.patientDetails;

                  return (

                    <div
                      className="today-appointment-card"
                      key={appointment.id}
                    >

                      <div className="today-appointment-header">

                        <div>

                          <h3>
                            Appointment #{appointment.id}
                          </h3>

                          <p>
                            Patient ID:{" "}
                            <strong>
                              {appointment.patientId}
                            </strong>
                          </p>

                        </div>

                        <span
                          className={`appointment-status ${normalizedStatus}`}
                        >
                          {status}
                        </span>

                      </div>

                      {/* PATIENT DETAILS */}
                      <div className="today-appointment-details">

                        <div>
                          <span>Patient Name</span>

                          <strong>
                            {patient?.name || "Not available"}
                          </strong>
                        </div>

                        <div>
                          <span>Phone Number</span>

                          <strong>
                            {patient?.phone || "Not available"}
                          </strong>
                        </div>

                        <div>
                          <span>Email</span>

                          <strong>
                            {patient?.email || "Not available"}
                          </strong>
                        </div>

                        <div>
                          <span>Department</span>

                          <strong>
                            {appointment.department || "Not assigned"}
                          </strong>
                        </div>

                        <div>
                          <span>Date</span>

                          <strong>
                            {appointment.appointmentDate || "Not assigned"}
                          </strong>
                        </div>

                        <div>
                          <span>Time</span>

                          <strong>
                            {appointment.appointmentTime || "Not assigned"}
                          </strong>
                        </div>

                        <div>
                          <span>Doctor</span>

                          <strong>
                            {appointment.doctorId ||
                              doctorId ||
                              "Not assigned"}
                          </strong>
                        </div>

                      </div>

                      {/* REASON */}
                      <div className="today-appointment-reason">

                        <span>Reason for Visit</span>

                        <p>
                          {appointment.reason ||
                            "No reason provided"}
                        </p>

                      </div>

                      {/* ADMIN NOTES */}
                      {appointment.notes && (

                        <div className="today-appointment-notes">

                          <span>Admin Notes</span>

                          <p>{appointment.notes}</p>

                        </div>

                      )}

                    </div>

                  );

                })}

              </div>

            )}

          </section>

          {/* QUICK ACTIONS */}
          <section className="quick-actions-section">

            <div className="section-header">

              <div>
                <h2>Quick Actions</h2>

                <p>
                  Manage your important activities.
                </p>
              </div>

            </div>

            <div className="quick-actions-grid">

              <button
                type="button"
                className="quick-action-card"
                onClick={() => navigateTo("appointments")}
              >

                <div className="quick-action-icon">📅</div>

                <div>
                  <h3>My Appointments</h3>

                  <p>
                    View and manage patient appointments
                  </p>
                </div>

                <span>→</span>

              </button>

              <button
                type="button"
                className="quick-action-card"
                onClick={() => navigateTo("patients")}
              >

                <div className="quick-action-icon">👥</div>

                <div>
                  <h3>My Patients</h3>

                  <p>
                    View your assigned patients
                  </p>
                </div>

                <span>→</span>

              </button>

              <button
                type="button"
                className="quick-action-card"
                onClick={() => navigateTo("prescriptions")}
              >

                <div className="quick-action-icon">💊</div>

                <div>
                  <h3>Prescriptions</h3>

                  <p>
                    Create prescriptions for patients
                  </p>
                </div>

                <span>→</span>

              </button>

              <button
                type="button"
                className="quick-action-card"
                onClick={() => navigateTo("doctor-profile")}
              >

                <div className="quick-action-icon">👤</div>

                <div>
                  <h3>My Profile</h3>

                  <p>
                    View your doctor profile
                  </p>
                </div>

                <span>→</span>

              </button>

            </div>

          </section>

        </div>

      </main>

    </div>
  );
};

export default DoctorDashboard;
