import { useEffect, useState } from "react";
import "./MyAppointments.css";

function MyAppointments() {

    const patientId = localStorage.getItem("patientId");

    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchAppointments = async () => {

        if (!patientId) {
            setError("Patient ID not found. Please login again.");
            setLoading(false);
            return;
        }

        try {

            const response = await fetch(
                `http://https://hospital-management-system-production-e9d93f53.up.railway.app/api/appointments/patient/${patientId}`
            );

            if (!response.ok) {
                throw new Error("Failed to load appointments");
            }

            const data = await response.json();

            setAppointments(data);

        } catch (error) {

            console.error("Error loading appointments:", error);

            setError("Unable to load appointments.");

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        fetchAppointments();
    }, [patientId]);


    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to cancel this appointment?"
        );

        if (!confirmDelete) {
            return;
        }

        try {

            const response = await fetch(
                `http://https://hospital-management-system-production-e9d93f53.up.railway.app/api/appointments/${id}`,
                {
                    method: "DELETE"
                }
            );

            if (!response.ok) {
                throw new Error("Failed to cancel appointment");
            }

            alert("Appointment cancelled successfully.");

            fetchAppointments();

        } catch (error) {

            console.error("Delete error:", error);

            alert("Unable to cancel appointment.");

        }
    };


    if (loading) {

        return (
            <div className="appointments-page">

                <div className="appointments-loading">
                    Loading your appointments...
                </div>

            </div>
        );

    }


    return (

        <div className="appointments-page">

            {/* Header */}

            <div className="appointments-header">

                <div>

                    <div className="appointments-label">
                        APPOINTMENTS
                    </div>

                    <h1>
                        My Appointments
                    </h1>

                    <p>
                        View and manage your scheduled appointments.
                    </p>

                </div>

                <div className="appointments-avatar">
                    📋
                </div>

            </div>


            {/* Error */}

            {error && (

                <div className="appointments-error">
                    {error}
                </div>

            )}


            {/* No appointments */}

            {!error && appointments.length === 0 && (

                <div className="appointments-empty">

                    <div className="empty-icon">
                        📅
                    </div>

                    <h2>
                        No Appointments Found
                    </h2>

                    <p>
                        You have not booked any appointments yet.
                    </p>

                </div>

            )}


            {/* Appointment list */}

            {appointments.length > 0 && (

                <div className="appointments-card">

                    <div className="appointments-card-title">

                        <div className="appointments-title-icon">
                            📋
                        </div>

                        <div>

                            <h2>
                                Your Appointments
                            </h2>

                            <p>
                                Patient ID: <strong>{patientId}</strong>
                            </p>

                        </div>

                    </div>


                    <div className="appointments-table-container">

                        <table className="appointments-table">

                            <thead>

                                <tr>

                                    <th>
                                        Department
                                    </th>

                                    <th>
                                        Date
                                    </th>

                                    <th>
                                        Time
                                    </th>

                                    <th>
                                        Reason / Symptoms
                                    </th>

                                    <th>
                                        Status
                                    </th>

                                    <th>
                                        Action
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {appointments.map((appointment) => (

                                    <tr key={appointment.id}>

                                        <td>
                                            <strong>
                                                {appointment.department}
                                            </strong>
                                        </td>

                                        <td>
                                            {appointment.appointmentDate}
                                        </td>

                                        <td>
                                            {appointment.appointmentTime}
                                        </td>

                                        <td>
                                            {appointment.reason}
                                        </td>

                                        <td>

                                            <span
                                                className={`appointment-status ${
                                                    appointment.status === "Pending"
                                                        ? "status-pending"
                                                        : appointment.status === "Approved"
                                                        ? "status-approved"
                                                        : "status-cancelled"
                                                }`}
                                            >
                                                {appointment.status}
                                            </span>

                                        </td>

                                        <td>

                                            <button
                                                className="cancel-appointment-btn"
                                                onClick={() =>
                                                    handleDelete(appointment.id)
                                                }
                                            >
                                                Cancel
                                            </button>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                </div>

            )}

        </div>
    );
}

export default MyAppointments;