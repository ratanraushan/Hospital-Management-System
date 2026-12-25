import React, {
  useEffect,
  useState
} from "react";

import "./DoctorPatients.css";
function DoctorPatients() {

  const [patients, setPatients] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const doctorId =
    localStorage.getItem("doctorId");


  useEffect(() => {

    const fetchPatients = async () => {

      try {

        setLoading(true);
        setError("");

        if (!doctorId) {
          throw new Error(
            "Doctor ID not found. Please login again."
          );
        }

        const response = await fetch(
          `http://https://hospital-management-system-production-e9d93f53.up.railway.app/api/patients/doctor/${encodeURIComponent(
            doctorId
          )}`
        );

        if (!response.ok) {
          throw new Error(
            "Failed to fetch patients."
          );
        }

        const data =
          await response.json();

        setPatients(
          Array.isArray(data)
            ? data
            : []
        );

      } catch (err) {

        console.error(
          "Error fetching patients:",
          err
        );

        setError(
          err.message ||
          "Unable to load patients."
        );

      } finally {

        setLoading(false);

      }

    };

    fetchPatients();

  }, [doctorId]);


  if (loading) {

    return (
      <div className="doctor-simple-page">

        <div className="doctor-simple-loading">

          <div className="doctor-loading-icon">
            👥
          </div>

          <h2>
            Loading Patients...
          </h2>

        </div>

      </div>
    );
  }


  if (error) {

    return (
      <div className="doctor-simple-page">

        <p className="doctor-page-eyebrow">
          MEDCARE DOCTOR PORTAL
        </p>

        <h1>
          My Patients
        </h1>

        <div className="doctor-error-card">
          <strong>
            Unable to load patients
          </strong>

          <p>
            {error}
          </p>
        </div>

      </div>
    );
  }


  return (
    <div className="doctor-simple-page">

      <div className="doctor-simple-header">

        <div>

          <p className="doctor-page-eyebrow">
            MEDCARE DOCTOR PORTAL
          </p>

          <h1>
            My Patients
          </h1>

          <p>
            Patients assigned to you through
            confirmed appointments.
          </p>

        </div>

        <div className="patient-count-card">

          <span>
            Total Patients
          </span>

          <strong>
            {patients.length}
          </strong>

        </div>

      </div>


      {patients.length === 0 ? (

        <div className="doctor-empty-card">

          <div>
            👥
          </div>

          <h2>
            No Patients Assigned
          </h2>

          <p>
            You currently have no confirmed
            patients assigned to you.
          </p>

        </div>

      ) : (

        <div className="doctor-patient-grid">

          {patients.map(
            patient => (

              <article
                className="doctor-patient-card"
                key={patient.id}
              >

                <div className="doctor-patient-header">

                  <div className="doctor-patient-avatar">
                    👤
                  </div>

                  <div>

                    <h3>
                      {patient.name ||
                        "Unknown Patient"}
                    </h3>

                    <p>
                      Patient ID:{" "}
                      <strong>
                        {patient.patientId}
                      </strong>
                    </p>

                  </div>

                </div>


                <div className="doctor-patient-details">

                  <div>
                    <span>Gender</span>
                    <strong>
                      {patient.gender ||
                        "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Date of Birth</span>
                    <strong>
                      {patient.dateOfBirth ||
                        "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Phone</span>
                    <strong>
                      {patient.phone ||
                        "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Blood Group</span>
                    <strong>
                      {patient.bloodGroup ||
                        "Not available"}
                    </strong>
                  </div>

                  <div className="patient-detail-full">
                    <span>Email</span>
                    <strong>
                      {patient.email ||
                        "Not available"}
                    </strong>
                  </div>

                  <div className="patient-detail-full">
                    <span>Address</span>
                    <strong>
                      {patient.address ||
                        "Not available"}
                    </strong>
                  </div>

                </div>

              </article>
            )
          )}

        </div>

      )}

    </div>
  );
}

export default DoctorPatients;