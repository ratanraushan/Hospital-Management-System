
import React, {
  useEffect,
  useState
} from "react";

import "./DoctorAppointments.css";

const API_URL =
  "http://https://hospital-management-system-production-e9d93f53.up.railway.app/api/appointments";

const DoctorAppointments = () => {

  const [appointments, setAppointments] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [completingId, setCompletingId] =
    useState(null);

  const [transferId, setTransferId] =
    useState(null);

  const [transferMessage, setTransferMessage] =
    useState("");

  const doctorId =
    localStorage.getItem("doctorId");


  // =========================================================
  // SORT APPOINTMENTS - NEWEST FIRST
  // =========================================================

  const sortAppointments = (data) => {

    if (!Array.isArray(data)) {
      return [];
    }

    return [...data].sort((a, b) => {

      const idA = Number(a.id) || 0;
      const idB = Number(b.id) || 0;

      return idB - idA;

    });
  };


  // =========================================================
  // LOAD APPOINTMENTS
  // =========================================================

  const loadAppointments = async () => {

    try {

      setLoading(true);
      setError("");

      if (!doctorId) {
        throw new Error(
          "Doctor ID not found. Please login again."
        );
      }

      const response = await fetch(
        `${API_URL}/doctor/${encodeURIComponent(
          doctorId
        )}`
      );

      if (!response.ok) {
        throw new Error(
          "Unable to load doctor appointments."
        );
      }

      const data = await response.json();

      setAppointments(
        sortAppointments(data)
      );

    } catch (err) {

      console.error(
        "Appointment loading error:",
        err
      );

      setError(
        err.message ||
        "Unable to load appointments."
      );

    } finally {

      setLoading(false);

    }
  };


  // =========================================================
  // COMPLETE APPOINTMENT
  // =========================================================

  const completeAppointment = async (
    appointmentId
  ) => {

    const confirmed = window.confirm(
      "Are you sure you want to mark this appointment as completed?"
    );

    if (!confirmed) {
      return;
    }

    try {

      setCompletingId(appointmentId);

      const response = await fetch(
        `${API_URL}/${appointmentId}/status`,
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            status: "Completed"
          })
        }
      );

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
          "Unable to complete appointment."
        );
      }

      setAppointments(current =>
        sortAppointments(
          current.map(appointment =>
            appointment.id === appointmentId
              ? {
                  ...appointment,
                  status: "Completed"
                }
              : appointment
          )
        )
      );

    } catch (err) {

      console.error(
        "Complete appointment error:",
        err
      );

      alert(
        err.message ||
        "Unable to complete appointment."
      );

    } finally {

      setCompletingId(null);

    }
  };


  // =========================================================
  // REQUEST APPOINTMENT TRANSFER
  // =========================================================

  const requestTransfer = async (
    appointment
  ) => {

    const reason = window.prompt(
      "Enter the reason for requesting transfer:"
    );

    if (
      reason === null ||
      reason.trim() === ""
    ) {
      return;
    }

    try {

      setTransferId(appointment.id);
      setTransferMessage("");

      const response = await fetch(
        `${API_URL}/${appointment.id}/transfer-request`,
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            transferRequested: true,
            transferReason: reason.trim()
          })
        }
      );

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
          "Unable to send transfer request."
        );
      }

      setAppointments(current =>
        sortAppointments(
          current.map(item =>
            item.id === appointment.id
              ? {
                  ...item,
                  transferRequested: true,
                  transferReason: reason.trim(),
                  transferStatus: "Pending"
                }
              : item
          )
        )
      );

      setTransferMessage(
        `Transfer request sent for Appointment #${appointment.id}.`
      );

    } catch (err) {

      console.error(
        "Transfer request error:",
        err
      );

      alert(
        err.message ||
        "Unable to send transfer request."
      );

    } finally {

      setTransferId(null);

    }
  };


  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {

    loadAppointments();

  }, []);


  // =========================================================
  // LOADING SCREEN
  // =========================================================

  if (loading) {

    return (
      <div className="doctor-appointments-container">

        <div className="doctor-appointments-loading">

          <div className="loading-icon">
            📅
          </div>

          <h3>
            Loading appointments...
          </h3>

          <p>
            Please wait.
          </p>

        </div>

      </div>
    );
  }


  // =========================================================
  // ERROR SCREEN
  // =========================================================

  if (error) {

    return (
      <div className="doctor-appointments-container">

        <div className="doctor-appointments-error">

          <div className="error-icon">
            ⚠️
          </div>

          <h3>
            Unable to load appointments
          </h3>

          <p>
            {error}
          </p>

          <button
            type="button"
            className="retry-button"
            onClick={loadAppointments}
          >
            Retry
          </button>

        </div>

      </div>
    );
  }


  // =========================================================
  // MAIN PAGE
  // =========================================================

  return (

    <div className="doctor-appointments-container">

      {/* PAGE HEADER */}

      <div className="doctor-appointments-header">

        <div>

          <p className="doctor-page-eyebrow">
            MEDCARE DOCTOR PORTAL
          </p>

          <h1>
            My Appointments
          </h1>

          <p>
            Appointments assigned to you
          </p>

        </div>

        <div className="doctor-id-display">

          Doctor ID:

          <strong>
            {doctorId || "N/A"}
          </strong>

        </div>

      </div>


      {/* TRANSFER SUCCESS MESSAGE */}

      {transferMessage && (

        <div className="transfer-success-message">

          ✓ {transferMessage}

        </div>

      )}


      {/* NO APPOINTMENTS */}

      {appointments.length === 0 ? (

        <div className="no-appointments">

          <div className="no-appointments-icon">
            📅
          </div>

          <h2>
            No Appointments Found
          </h2>

          <p>
            You currently have no appointments
            assigned to you.
          </p>

        </div>

      ) : (

        <div className="appointments-list">

          {appointments.map(appointment => {

            const status =
              appointment.status || "Pending";

            const normalizedStatus =
              String(status).toLowerCase();

            const isConfirmed =
              normalizedStatus === "confirmed";

            const isCompleted =
              normalizedStatus === "completed";

            const transferRequested =
              appointment.transferRequested === true ||
              appointment.transferRequested === 1;

            // A doctor can request transfer after
            // confirmation or after completion.
            const canRequestTransfer =
              (isConfirmed || isCompleted) &&
              !transferRequested;


            return (

              <article
                className="appointment-card"
                key={appointment.id}
              >

                {/* APPOINTMENT HEADER */}

                <div className="appointment-card-header">

                  <div>

                    <h3>
                      Appointment #{appointment.id}
                    </h3>

                    <span className="patient-id">

                      Patient ID:

                      <strong>
                        {" "}
                        {appointment.patientId}
                      </strong>

                    </span>

                  </div>

                  <span
                    className={
                      `appointment-status ${normalizedStatus}`
                    }
                  >
                    {status}
                  </span>

                </div>


                {/* APPOINTMENT DETAILS */}

                <div className="appointment-details">

                  <div className="appointment-detail">

                    <span className="detail-label">
                      Department
                    </span>

                    <span className="detail-value">
                      {appointment.department ||
                        "Not assigned"}
                    </span>

                  </div>


                  <div className="appointment-detail">

                    <span className="detail-label">
                      Date
                    </span>

                    <span className="detail-value">
                      {appointment.appointmentDate ||
                        "Not assigned"}
                    </span>

                  </div>


                  <div className="appointment-detail">

                    <span className="detail-label">
                      Time
                    </span>

                    <span className="detail-value">
                      {appointment.appointmentTime ||
                        "Not assigned"}
                    </span>

                  </div>


                  <div className="appointment-detail">

                    <span className="detail-label">
                      Doctor
                    </span>

                    <span className="detail-value">
                      {appointment.doctorId ||
                        doctorId ||
                        "Not assigned"}
                    </span>

                  </div>

                </div>


                {/* REASON FOR VISIT */}

                <div className="appointment-reason">

                  <span className="detail-label">
                    Reason for Visit
                  </span>

                  <p>
                    {appointment.reason ||
                      "No reason provided"}
                  </p>

                </div>


                {/* ADMIN NOTES */}

                {appointment.notes && (

                  <div className="appointment-notes">

                    <span className="detail-label">
                      Admin Notes
                    </span>

                    <p>
                      {appointment.notes}
                    </p>

                  </div>

                )}


                {/* TRANSFER STATUS */}

                {transferRequested && (

                  <div className="transfer-requested-box">

                    <strong>
                      Transfer Request Submitted
                    </strong>

                    {appointment.transferStatus && (

                      <p>
                        Status: {appointment.transferStatus}
                      </p>

                    )}

                    {appointment.transferReason && (

                      <p>
                        Reason: {appointment.transferReason}
                      </p>

                    )}

                  </div>

                )}


                {/* APPOINTMENT ACTIONS */}

                <div className="appointment-actions">

                  {/* COMPLETE BUTTON */}

                  {isConfirmed && (

                    <button
                      type="button"
                      className="complete-appointment-button"
                      onClick={() =>
                        completeAppointment(appointment.id)
                      }
                      disabled={
                        completingId === appointment.id
                      }
                    >

                      {completingId === appointment.id
                        ? "Completing..."
                        : "✓ Complete Appointment"}

                    </button>

                  )}


                  {/* TRANSFER BUTTON */}

                  {canRequestTransfer && (

                    <button
                      type="button"
                      className="transfer-request-button"
                      onClick={() =>
                        requestTransfer(appointment)
                      }
                      disabled={
                        transferId === appointment.id
                      }
                    >

                      {transferId === appointment.id
                        ? "Sending..."
                        : "↗ Transfer Request"}

                    </button>

                  )}


                  {/* COMPLETED MESSAGE */}

                  {isCompleted && (

                    <span className="completed-message">
                      ✓ Appointment Completed
                    </span>

                  )}

                </div>

              </article>

            );

          })}

        </div>

      )}

    </div>

  );
};

export default DoctorAppointments;
