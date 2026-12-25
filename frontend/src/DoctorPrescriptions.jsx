
import React, { useEffect, useState } from "react";
import "./DoctorPrescriptions.css";

const API_BASE = "http://https://hospital-management-system-production-e9d93f53.up.railway.app/api";

const EMPTY_FORM = {
  diagnosis: "",
  medicines: "",
  dosage: "",
  duration: "",
  instructions: "",
};

const DoctorPrescriptions = () => {
  const [appointments, setAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [patient, setPatient] = useState(null);
  const [previousPrescriptions, setPreviousPrescriptions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [patientLoading, setPatientLoading] = useState(false);
  const [prescriptionsLoading, setPrescriptionsLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [patientError, setPatientError] = useState("");
  const [prescriptionError, setPrescriptionError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState(EMPTY_FORM);

  const doctorId = localStorage.getItem("doctorId");


  // =========================================================
  // LOAD DOCTOR APPOINTMENTS
  // =========================================================

  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      if (!doctorId) {
        throw new Error("Doctor ID not found. Please login again.");
      }

      const response = await fetch(
        `${API_BASE}/appointments/doctor/${encodeURIComponent(doctorId)}`
      );

      if (!response.ok) {
        throw new Error("Unable to load doctor appointments.");
      }

      const data = await response.json();

      const completedAppointments = Array.isArray(data)
        ? data.filter(
            (appointment) =>
              String(appointment.status || "").toLowerCase() === "completed"
          )
        : [];

      setAppointments(completedAppointments);
    } catch (err) {
      console.error("Prescription appointment loading error:", err);
      setError(err.message || "Unable to load completed appointments.");
    } finally {
      setLoading(false);
    }
  };


  // =========================================================
  // LOAD PATIENT INFORMATION
  // =========================================================

  const loadPatient = async (patientId) => {
    try {
      setPatientLoading(true);
      setPatientError("");
      setPatient(null);

      const response = await fetch(
        `${API_BASE}/patients/patient/${encodeURIComponent(patientId)}`
      );

      if (!response.ok) {
        throw new Error("Unable to load patient information.");
      }

      const data = await response.json();
      setPatient(data);
    } catch (err) {
      console.error("Patient loading error:", err);
      setPatientError(
        err.message || "Unable to load patient information."
      );
    } finally {
      setPatientLoading(false);
    }
  };


  // =========================================================
  // LOAD ALL PRESCRIPTIONS FOR THE SELECTED APPOINTMENT
  // =========================================================

  const loadAppointmentPrescriptions = async (appointmentId) => {
    try {
      setPrescriptionsLoading(true);
      setPrescriptionError("");
      setPreviousPrescriptions([]);

      const response = await fetch(
        `${API_BASE}/prescriptions/appointment/${appointmentId}`
      );

      if (!response.ok) {
        throw new Error("Unable to load previous prescriptions.");
      }

      const data = await response.json();

      setPreviousPrescriptions(
        Array.isArray(data) ? data : []
      );
    } catch (err) {
      console.error("Prescription history loading error:", err);
      setPrescriptionError(
        err.message || "Unable to load prescription history."
      );
    } finally {
      setPrescriptionsLoading(false);
    }
  };


  // =========================================================
  // SELECT APPOINTMENT
  // =========================================================

  const selectAppointment = async (appointment) => {
    setSelectedAppointment(appointment);
    setSuccess("");
    setError("");
    setPrescriptionError("");
    setPreviousPrescriptions([]);
    setPatient(null);
    setFormData({ ...EMPTY_FORM });

    const tasks = [];

    if (appointment.patientId) {
      tasks.push(loadPatient(appointment.patientId));
    }

    tasks.push(loadAppointmentPrescriptions(appointment.id));

    await Promise.all(tasks);
  };


  // =========================================================
  // HANDLE FORM CHANGE
  // =========================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };


  // =========================================================
  // SAVE PRESCRIPTION
  // =========================================================

  const savePrescription = async (event) => {
    event.preventDefault();

    if (!selectedAppointment) {
      alert("Please select an appointment.");
      return;
    }

    if (!doctorId) {
      alert("Doctor ID not found. Please login again.");
      return;
    }

    if (!formData.diagnosis.trim()) {
      alert("Diagnosis is required.");
      return;
    }

    if (!formData.medicines.trim()) {
      alert("Medicines are required.");
      return;
    }

    // Prevent the same doctor from creating a duplicate.
    const alreadyCreated = previousPrescriptions.some(
      (prescription) =>
        String(prescription.doctorId) === String(doctorId)
    );

    if (alreadyCreated) {
      alert(
        "You have already created a prescription for this appointment."
      );
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE}/prescriptions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            appointmentId: selectedAppointment.id,

            // The backend validates this doctor against
            // the current or previous appointment assignment.
            doctorId: doctorId,

            diagnosis: formData.diagnosis.trim(),
            medicines: formData.medicines.trim(),
            dosage: formData.dosage.trim(),
            duration: formData.duration.trim(),
            instructions: formData.instructions.trim(),
          }),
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
          typeof data === "string"
            ? data
            : data.error || data.message || "Unable to save prescription."
        );
      }

      setSuccess(
        `Prescription ${data.prescriptionId} created successfully.`
      );

      setFormData({ ...EMPTY_FORM });

      // Refresh the history so the newly created prescription appears.
      await loadAppointmentPrescriptions(selectedAppointment.id);
    } catch (err) {
      console.error("Prescription saving error:", err);

      setError(
        err.message || "Unable to save prescription."
      );
    } finally {
      setSaving(false);
    }
  };


  // =========================================================
  // CHECK WHETHER CURRENT DOCTOR ALREADY PRESCRIBED
  // =========================================================

  const currentDoctorHasPrescription = previousPrescriptions.some(
    (prescription) =>
      String(prescription.doctorId) === String(doctorId)
  );


  // =========================================================
  // LOAD ON PAGE OPEN
  // =========================================================

  useEffect(() => {
    loadAppointments();
  }, []);


  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="doctor-prescriptions-container">
        <div className="doctor-prescriptions-loading">
          <h3>Loading completed appointments...</h3>
        </div>
      </div>
    );
  }


  // =========================================================
  // MAIN PAGE
  // =========================================================

  return (
    <div className="doctor-prescriptions-container">

      {/* HEADER */}

      <div className="doctor-prescriptions-header">
        <div>
          <h1>Prescriptions</h1>

          <p>
            Create prescriptions for completed appointments
          </p>
        </div>

        <div className="doctor-id-display">
          Doctor ID: <strong>{doctorId}</strong>
        </div>
      </div>


      {/* GENERAL ERROR */}

      {error && (
        <div className="prescription-error">
          {error}
        </div>
      )}


      {/* SUCCESS */}

      {success && (
        <div className="prescription-success">
          ✓ {success}
        </div>
      )}


      {/* NO APPOINTMENTS */}

      {appointments.length === 0 ? (
        <div className="no-prescription-appointments">
          <div className="no-prescription-icon">
            💊
          </div>

          <h2>
            No completed appointments
          </h2>

          <p>
            Prescriptions can be created after an
            appointment has been completed.
          </p>
        </div>
      ) : (
        <div className="prescription-workspace">

          {/* LEFT SIDE - COMPLETED APPOINTMENTS */}

          <div className="completed-appointments-panel">
            <div className="panel-header">
              <h2>
                Completed Appointments
              </h2>

              <span>
                {appointments.length}
              </span>
            </div>

            <div className="completed-appointments-list">
              {appointments.map((appointment) => (
                <button
                  type="button"
                  key={appointment.id}
                  className={
                    selectedAppointment?.id === appointment.id
                      ? "completed-appointment-item selected"
                      : "completed-appointment-item"
                  }
                  onClick={() => selectAppointment(appointment)}
                >
                  <div className="appointment-item-top">
                    <strong>
                      Appointment #{appointment.id}
                    </strong>

                    <span>
                      ✓ Completed
                    </span>
                  </div>

                  <div className="appointment-item-info">
                    <div>
                      <small>Patient</small>
                      <strong>{appointment.patientId}</strong>
                    </div>

                    <div>
                      <small>Department</small>
                      <strong>
                        {appointment.department || "Not assigned"}
                      </strong>
                    </div>

                    <div>
                      <small>Date</small>
                      <strong>
                        {appointment.appointmentDate || "Not assigned"}
                      </strong>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>


          {/* RIGHT SIDE - PRESCRIPTION FORM */}

          <div className="prescription-form-panel">

            {!selectedAppointment ? (
              <div className="prescription-form-empty">
                <div>💊</div>

                <h2>
                  Select an Appointment
                </h2>

                <p>
                  Select a completed appointment from
                  the left to view prescription history
                  and write a prescription.
                </p>
              </div>
            ) : (
              <>

                {/* APPOINTMENT INFORMATION */}

                <div className="prescription-section">
                  <h2>
                    Appointment Information
                  </h2>

                  <div className="prescription-info-grid">
                    <div>
                      <span>Appointment ID</span>
                      <strong>#{selectedAppointment.id}</strong>
                    </div>

                    <div>
                      <span>Patient ID</span>
                      <strong>{selectedAppointment.patientId}</strong>
                    </div>

                    <div>
                      <span>Currently Assigned Doctor</span>
                      <strong>
                        {selectedAppointment.doctorId || doctorId}
                      </strong>
                    </div>

                    <div>
                      <span>Department</span>
                      <strong>
                        {selectedAppointment.department || "Not assigned"}
                      </strong>
                    </div>

                    <div>
                      <span>Appointment Date</span>
                      <strong>
                        {selectedAppointment.appointmentDate || "Not assigned"}
                      </strong>
                    </div>

                    <div>
                      <span>Appointment Time</span>
                      <strong>
                        {selectedAppointment.appointmentTime || "Not assigned"}
                      </strong>
                    </div>
                  </div>
                </div>


                {/* PATIENT INFORMATION */}

                <div className="prescription-section">
                  <h2>
                    Patient Information
                  </h2>

                  {patientLoading ? (
                    <p className="loading-patient">
                      Loading patient information...
                    </p>
                  ) : patientError ? (
                    <p className="patient-error">
                      {patientError}
                    </p>
                  ) : patient ? (
                    <div className="patient-info-grid">
                      <div>
                        <span>Patient Name</span>
                        <strong>
                          {patient.name || "Not available"}
                        </strong>
                      </div>

                      <div>
                        <span>Patient ID</span>
                        <strong>
                          {patient.patientId || "Not available"}
                        </strong>
                      </div>

                      <div>
                        <span>Date of Birth</span>
                        <strong>
                          {patient.dateOfBirth || "Not available"}
                        </strong>
                      </div>

                      <div>
                        <span>Gender</span>
                        <strong>
                          {patient.gender || "Not available"}
                        </strong>
                      </div>

                      <div>
                        <span>Contact</span>
                        <strong>
                          {patient.phone || "Not available"}
                        </strong>
                      </div>

                      <div>
                        <span>Email</span>
                        <strong>
                          {patient.email || "Not available"}
                        </strong>
                      </div>

                      <div>
                        <span>Blood Group</span>
                        <strong>
                          {patient.bloodGroup || "Not available"}
                        </strong>
                      </div>
                    </div>
                  ) : (
                    <p>
                      Patient information not available.
                    </p>
                  )}
                </div>


                {/* REASON FOR VISIT */}

                <div className="prescription-section">
                  <h2>
                    Reason / Symptoms
                  </h2>

                  <div className="readonly-reason">
                    {selectedAppointment.reason || "No reason provided"}
                  </div>
                </div>


                {/* PREVIOUS PRESCRIPTION HISTORY */}

                <div className="prescription-section">
                  <h2>
                    Previous Prescription History
                  </h2>

                  {prescriptionsLoading ? (
                    <p>Loading prescription history...</p>
                  ) : prescriptionError ? (
                    <p className="patient-error">
                      {prescriptionError}
                    </p>
                  ) : previousPrescriptions.length === 0 ? (
                    <p>
                      No prescriptions have been created for this appointment yet.
                    </p>
                  ) : (
                    <div className="previous-prescriptions-list">
                      {previousPrescriptions.map((prescription) => (
                        <div
                          className="previous-prescription-card"
                          key={prescription.id}
                        >
                          <h3>
                            Prescription {prescription.prescriptionId}
                          </h3>

                          <p>
                            <strong>Created by Doctor ID:</strong>{" "}
                            {prescription.doctorId}
                          </p>

                          <p>
                            <strong>Date:</strong>{" "}
                            {prescription.prescriptionDate || "Not available"}
                          </p>

                          <p>
                            <strong>Diagnosis:</strong>{" "}
                            {prescription.diagnosis || "Not provided"}
                          </p>

                          <p>
                            <strong>Medicines:</strong>
                          </p>

                          <div className="readonly-reason">
                            {prescription.medicines || "Not provided"}
                          </div>

                          <p>
                            <strong>Dosage:</strong>{" "}
                            {prescription.dosage || "Not provided"}
                          </p>

                          <p>
                            <strong>Duration:</strong>{" "}
                            {prescription.duration || "Not provided"}
                          </p>

                          <p>
                            <strong>Instructions:</strong>{" "}
                            {prescription.instructions || "Not provided"}
                          </p>

                        </div>
                      ))}
                    </div>
                  )}
                </div>


                {/* MEDICAL INFORMATION FORM */}

                <form
                  onSubmit={savePrescription}
                  className="prescription-form"
                >
                  <div className="prescription-section">
                    <h2>
                      Medical Information
                    </h2>

                    {currentDoctorHasPrescription ? (
                      <div className="prescription-success">
                        You have already created a prescription
                        for this appointment. Your existing
                        prescription is shown in the history above.
                      </div>
                    ) : (
                      <>

                        {/* DIAGNOSIS */}

                        <div className="form-group">
                          <label htmlFor="diagnosis">
                            Diagnosis *
                          </label>

                          <textarea
                            id="diagnosis"
                            name="diagnosis"
                            value={formData.diagnosis}
                            onChange={handleChange}
                            placeholder="Enter diagnosis..."
                            rows="3"
                            required
                          />
                        </div>


                        {/* MEDICINES */}

                        <div className="form-group">
                          <label htmlFor="medicines">
                            Medicines *
                          </label>

                          <textarea
                            id="medicines"
                            name="medicines"
                            value={formData.medicines}
                            onChange={handleChange}
                            placeholder="Enter prescribed medicines..."
                            rows="5"
                            required
                          />
                        </div>


                        {/* DOSAGE */}

                        <div className="form-group">
                          <label htmlFor="dosage">
                            Dosage
                          </label>

                          <textarea
                            id="dosage"
                            name="dosage"
                            value={formData.dosage}
                            onChange={handleChange}
                            placeholder="Example: 1 tablet twice daily after meals"
                            rows="3"
                          />
                        </div>


                        {/* DURATION */}

                        <div className="form-group">
                          <label htmlFor="duration">
                            Duration
                          </label>

                          <input
                            type="text"
                            id="duration"
                            name="duration"
                            value={formData.duration}
                            onChange={handleChange}
                            placeholder="Example: 5 days"
                          />
                        </div>


                        {/* INSTRUCTIONS */}

                        <div className="form-group">
                          <label htmlFor="instructions">
                            Instructions
                          </label>

                          <textarea
                            id="instructions"
                            name="instructions"
                            value={formData.instructions}
                            onChange={handleChange}
                            placeholder="Additional instructions for the patient..."
                            rows="4"
                          />
                        </div>


                        {/* SUBMIT */}

                        <div className="prescription-form-actions">
                          <button
                            type="submit"
                            className="save-prescription-button"
                            disabled={
                              saving ||
                              patientLoading ||
                              prescriptionsLoading
                            }
                          >
                            {saving
                              ? "Saving Prescription..."
                              : "Create Prescription"}
                          </button>
                        </div>

                      </>
                    )}
                  </div>
                </form>

              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorPrescriptions;
