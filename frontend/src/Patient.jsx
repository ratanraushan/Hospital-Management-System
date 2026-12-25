import { useEffect, useState } from "react";

function Patient() {
  const [patients, setPatients] = useState([]);

  const [form, setForm] = useState({
    patientId: "",
    name: "",
    dateOfBirth: "",
    gender: "",
    phone: "",
    email: "",
    address: "",
    bloodGroup: "",
    emergencyContact: ""
  });

  const [editingId, setEditingId] = useState(null);

  const API_URL = "http://https://hospital-management-system-production-e9d93f53.up.railway.app/api/patients";

  // ============================
  // GET ALL PATIENTS
  // ============================
  const fetchPatients = async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch patients");
      }

      const data = await response.json();

      setPatients(data);
    } catch (error) {
      console.error("Error fetching patients:", error);
    }
  };

  // Load patients when page opens
  useEffect(() => {
    fetchPatients();
  }, []);

  // ============================
  // HANDLE INPUT CHANGE
  // ============================
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // ============================
  // ADD / UPDATE PATIENT
  // ============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let response;

      // UPDATE PATIENT
      if (editingId) {
        response = await fetch(`${API_URL}/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        });
      }

      // ADD PATIENT
      else {
        response = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        });
      }

      if (!response.ok) {
        throw new Error("Failed to save patient");
      }

      // Success message
      alert(
        editingId
          ? "Patient updated successfully!"
          : "Patient added successfully!"
      );

      // Clear form
      setForm({
        patientId: "",
        name: "",
        dateOfBirth: "",
        gender: "",
        phone: "",
        email: "",
        address: "",
        bloodGroup: "",
        emergencyContact: ""
      });

      // Exit edit mode
      setEditingId(null);

      // Refresh patient list
      fetchPatients();

    } catch (error) {
      console.error("Error saving patient:", error);
      alert("Error saving patient");
    }
  };

  // ============================
  // EDIT PATIENT
  // ============================
  const handleEdit = (patient) => {
    setEditingId(patient.id);

    setForm({
      patientId: patient.patientId || "",
      name: patient.name || "",
      dateOfBirth: patient.dateOfBirth || "",
      gender: patient.gender || "",
      phone: patient.phone || "",
      email: patient.email || "",
      address: patient.address || "",
      bloodGroup: patient.bloodGroup || "",
      emergencyContact: patient.emergencyContact || ""
    });

    // Scroll to top so user can see the form
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // ============================
  // DELETE PATIENT
  // ============================
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this patient?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      alert("Patient deleted successfully!");

      // Refresh patient list
      fetchPatients();

    } catch (error) {
      console.error("Error deleting patient:", error);
      alert("Error deleting patient");
    }
  };

  // ============================
  // CANCEL EDIT
  // ============================
  const handleCancelEdit = () => {
    setEditingId(null);

    setForm({
      patientId: "",
      name: "",
      dateOfBirth: "",
      gender: "",
      phone: "",
      email: "",
      address: "",
      bloodGroup: "",
      emergencyContact: ""
    });
  };

  // ============================
  // UI
  // ============================
  return (
    <div className="patient-page">

      {/* PAGE TITLE */}
      <h1>Patient Management</h1>

      <p className="patient-subtitle">
        Manage patient information and records
      </p>

      {/* ============================
          PATIENT FORM
          ============================ */}
      <form className="patient-form" onSubmit={handleSubmit}>

        <input
          name="patientId"
          placeholder="Patient ID"
          value={form.patientId}
          onChange={handleChange}
          required
        />

        <input
          name="name"
          placeholder="Patient Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          type="date"
          name="dateOfBirth"
          value={form.dateOfBirth}
          onChange={handleChange}
          required
        />

        <select
          name="gender"
          value={form.gender}
          onChange={handleChange}
          required
        >
          <option value="">Select Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>

        <input
          name="phone"
          placeholder="Phone"
          value={form.phone}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          name="address"
          placeholder="Address"
          value={form.address}
          onChange={handleChange}
          required
        />

        <input
          name="bloodGroup"
          placeholder="Blood Group"
          value={form.bloodGroup}
          onChange={handleChange}
          required
        />

        <input
          name="emergencyContact"
          placeholder="Emergency Contact"
          value={form.emergencyContact}
          onChange={handleChange}
          required
        />

        {/* SUBMIT BUTTON */}
        <button type="submit">
          {editingId ? "Update Patient" : "Add Patient"}
        </button>

        {/* CANCEL BUTTON ONLY DURING EDIT */}
        {editingId && (
          <button
            type="button"
            className="cancel-btn"
            onClick={handleCancelEdit}
          >
            Cancel
          </button>
        )}

      </form>

      {/* ============================
          PATIENT LIST
          ============================ */}

      <h2>Patient List</h2>

      <div className="patient-table-container">

        <table className="patient-table">

          <thead>
            <tr>
              <th>ID</th>
              <th>Patient ID</th>
              <th>Name</th>
              <th>Date of Birth</th>
              <th>Gender</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Address</th>
              <th>Blood Group</th>
              <th>Emergency Contact</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {patients.length > 0 ? (

              patients.map((patient) => (

                <tr key={patient.id}>

                  <td>{patient.id}</td>

                  <td>{patient.patientId}</td>

                  <td>{patient.name}</td>

                  <td>{patient.dateOfBirth}</td>

                  <td>{patient.gender}</td>

                  <td>{patient.phone}</td>

                  <td>{patient.email}</td>

                  <td>{patient.address}</td>

                  <td>{patient.bloodGroup}</td>

                  <td>{patient.emergencyContact}</td>

                  <td className="action-buttons">

                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(patient)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(patient.id)}
                    >
                      Delete
                    </button>

                  </td>

                </tr>

              ))

            ) : (

              <tr>
                <td colSpan="11" className="no-patients">
                  No patients found
                </td>
              </tr>

            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default Patient;