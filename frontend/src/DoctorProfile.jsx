import { useEffect, useState } from "react";
import "./DoctorProfile.css";

function DoctorProfile() {
  const [doctor, setDoctor] = useState(null);
  const [formData, setFormData] = useState({
    doctorId: "",
    name: "",
    specialization: "",
    qualification: "",
    phone: "",
    email: "",
    experience: "",
    availability: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const doctorId = localStorage.getItem("doctorId");

  // =========================================
  // LOAD LOGGED-IN DOCTOR
  // =========================================

  useEffect(() => {
    fetchDoctor();
  }, []);

  const fetchDoctor = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      if (!doctorId) {
        setError("Doctor ID not found. Please login again.");
        setLoading(false);
        return;
      }

      const response = await fetch(
        "http://https://hospital-management-system-production-e9d93f53.up.railway.app/api/doctors"
      );

      if (!response.ok) {
        throw new Error("Failed to load doctor information.");
      }

      const doctors = await response.json();

      const loggedInDoctor = doctors.find(
        (doctor) =>
          String(doctor.doctorId).trim() ===
          String(doctorId).trim()
      );

      if (!loggedInDoctor) {
        setError("Doctor profile not found.");
        setLoading(false);
        return;
      }

      setDoctor(loggedInDoctor);

      setFormData({
        doctorId: loggedInDoctor.doctorId || "",
        name: loggedInDoctor.name || "",
        specialization: loggedInDoctor.specialization || "",
        qualification: loggedInDoctor.qualification || "",
        phone: loggedInDoctor.phone || "",
        email: loggedInDoctor.email || "",
        experience: loggedInDoctor.experience || "",
        availability: loggedInDoctor.availability || "",
      });

      // Keep localStorage doctor name updated
      if (loggedInDoctor.name) {
        localStorage.setItem(
          "doctorName",
          loggedInDoctor.name
        );
      }

    } catch (err) {
      console.error("DOCTOR PROFILE ERROR:", err);
      setError(
        err.message || "Unable to load doctor profile."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================
  // INPUT CHANGE
  // =========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================================
  // SAVE PROFILE
  // =========================================

  const handleSave = async (e) => {
    e.preventDefault();

    if (!doctor || !doctor.id) {
      setError("Doctor information is not available.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `http://https://hospital-management-system-production-e9d93f53.up.railway.app/api/doctors/${doctor.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            doctorId: formData.doctorId,
            name: formData.name,
            specialization: formData.specialization,
            qualification: formData.qualification,
            phone: formData.phone,
            email: formData.email,
            experience: formData.experience,
            availability: formData.availability,
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          errorText || "Failed to update profile."
        );
      }

      const updatedDoctor = await response.json();

      setDoctor(updatedDoctor);

      setFormData({
        doctorId: updatedDoctor.doctorId || "",
        name: updatedDoctor.name || "",
        specialization:
          updatedDoctor.specialization || "",
        qualification:
          updatedDoctor.qualification || "",
        phone: updatedDoctor.phone || "",
        email: updatedDoctor.email || "",
        experience: updatedDoctor.experience || "",
        availability:
          updatedDoctor.availability || "",
      });

      // Update stored doctor name
      if (updatedDoctor.name) {
        localStorage.setItem(
          "doctorName",
          updatedDoctor.name
        );
      }

      setEditing(false);
      setMessage("Profile updated successfully.");

    } catch (err) {
      console.error("UPDATE DOCTOR PROFILE ERROR:", err);

      setError(
        err.message || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================
  // CANCEL EDIT
  // =========================================

  const handleCancel = () => {
    if (!doctor) return;

    setFormData({
      doctorId: doctor.doctorId || "",
      name: doctor.name || "",
      specialization: doctor.specialization || "",
      qualification: doctor.qualification || "",
      phone: doctor.phone || "",
      email: doctor.email || "",
      experience: doctor.experience || "",
      availability: doctor.availability || "",
    });

    setEditing(false);
    setError("");
    setMessage("");
  };

  // =========================================
  // LOADING
  // =========================================

  if (loading) {
    return (
      <div className="doctor-profile-page">

        <p className="doctor-profile-eyebrow">
          MEDCARE DOCTOR PORTAL
        </p>

        <div className="doctor-profile-header">
          <div>
            <h1>My Profile</h1>
            <p>
              View and manage your professional information.
            </p>
          </div>
        </div>

        <div className="doctor-profile-message">
          Loading doctor profile...
        </div>

      </div>
    );
  }

  // =========================================
  // ERROR
  // =========================================

  if (error && !doctor) {
    return (
      <div className="doctor-profile-page">

        <p className="doctor-profile-eyebrow">
          MEDCARE DOCTOR PORTAL
        </p>

        <div className="doctor-profile-header">
          <div>
            <h1>My Profile</h1>
            <p>
              View and manage your professional information.
            </p>
          </div>
        </div>

        <div className="doctor-profile-error">
          ⚠️ {error}
        </div>

      </div>
    );
  }

  return (
    <div className="doctor-profile-page">

      {/* =========================================
          PAGE HEADER
      ========================================= */}

      <p className="doctor-profile-eyebrow">
        MEDCARE DOCTOR PORTAL
      </p>

      <div className="doctor-profile-header">

        <div>
          <h1>My Profile</h1>

          <p>
            View and manage your professional information.
          </p>
        </div>

        {!editing && (
          <button
            type="button"
            className="doctor-profile-edit-button"
            onClick={() => {
              setEditing(true);
              setMessage("");
              setError("");
            }}
          >
            ✏️ Edit Profile
          </button>
        )}

      </div>

      {/* =========================================
          SUCCESS MESSAGE
      ========================================= */}

      {message && (
        <div className="doctor-profile-success">
          ✓ {message}
        </div>
      )}

      {/* =========================================
          ERROR MESSAGE
      ========================================= */}

      {error && doctor && (
        <div className="doctor-profile-error">
          ⚠️ {error}
        </div>
      )}

      {/* =========================================
          PROFILE CARD
      ========================================= */}

      <form
        className="doctor-profile-card"
        onSubmit={handleSave}
      >

        <div className="doctor-profile-card-header">

          <div className="doctor-profile-avatar">
            👨‍⚕️
          </div>

          <div>
            <h2>
              {doctor?.name || "Doctor"}
            </h2>

            <p>
              {doctor?.specialization ||
                "Medical Professional"}
            </p>
          </div>

        </div>

        {/* =========================================
            PERSONAL / PROFESSIONAL INFORMATION
        ========================================= */}

        <div className="doctor-profile-section">

          <h3>Professional Information</h3>

          <div className="doctor-profile-grid">

            {/* Doctor ID */}

            <div className="doctor-profile-field">

              <label>
                Doctor ID
              </label>

              <input
                type="text"
                name="doctorId"
                value={formData.doctorId}
                readOnly
                className="doctor-profile-readonly"
              />

            </div>

            {/* Name */}

            <div className="doctor-profile-field">

              <label>
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!editing}
                required
              />

            </div>

            {/* Specialization */}

            <div className="doctor-profile-field">

              <label>
                Specialization
              </label>

              <input
                type="text"
                name="specialization"
                value={formData.specialization}
                onChange={handleChange}
                disabled={!editing}
              />

            </div>

            {/* Qualification */}

            <div className="doctor-profile-field">

              <label>
                Qualification
              </label>

              <input
                type="text"
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
                disabled={!editing}
              />

            </div>

            {/* Experience */}

            <div className="doctor-profile-field">

              <label>
                Experience
              </label>

              <input
                type="text"
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                disabled={!editing}
                placeholder="e.g. 5 Years"
              />

            </div>

            {/* Availability */}

            <div className="doctor-profile-field">

              <label>
                Availability
              </label>

              <input
                type="text"
                name="availability"
                value={formData.availability}
                onChange={handleChange}
                disabled={!editing}
                placeholder="e.g. Mon-Fri, 9 AM - 5 PM"
              />

            </div>

          </div>

        </div>

        {/* =========================================
            CONTACT INFORMATION
        ========================================= */}

        <div className="doctor-profile-section">

          <h3>Contact Information</h3>

          <div className="doctor-profile-grid">

            {/* Phone */}

            <div className="doctor-profile-field">

              <label>
                Phone
              </label>

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={!editing}
                placeholder="Enter phone number"
              />

            </div>

            {/* Email */}

            <div className="doctor-profile-field">

              <label>
                Email
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={!editing}
                placeholder="Enter email"
              />

            </div>

          </div>

        </div>

        {/* =========================================
            ACTION BUTTONS
        ========================================= */}

        {editing && (
          <div className="doctor-profile-actions">

            <button
              type="button"
              className="doctor-profile-cancel-button"
              onClick={handleCancel}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="doctor-profile-save-button"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : "Save Changes"}
            </button>

          </div>
        )}

      </form>

    </div>
  );
}

export default DoctorProfile;