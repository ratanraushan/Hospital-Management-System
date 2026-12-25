import { useEffect, useState } from "react";
import "./PatientProfile.css";

function PatientProfile() {
    const [patient, setPatient] = useState(null);
    const [originalPatient, setOriginalPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    const patientId = localStorage.getItem("patientId");

    // LOAD PATIENT
    const fetchPatient = async () => {
        if (!patientId) {
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(
                `http://https://hospital-management-system-production-e9d93f53.up.railway.app/api/patients/patient/${patientId}`
            );

            if (!response.ok) {
                throw new Error("Patient not found");
            }

            const data = await response.json();

            setPatient(data);
            setOriginalPatient(data);
        } catch (error) {
            console.error("Error loading patient:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPatient();
    }, [patientId]);

    // HANDLE INPUT CHANGE
    const handleChange = (e) => {
        const { name, value } = e.target;

        setPatient((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // EDIT PROFILE
    const handleEdit = () => {
        setOriginalPatient({ ...patient });
        setEditing(true);
    };

    // SAVE PROFILE
    const handleSave = async () => {
        if (!patientId) {
            alert("Patient ID not found. Please login again.");
            return;
        }

        setSaving(true);

        try {
            const response = await fetch(
                `http://https://hospital-management-system-production-e9d93f53.up.railway.app/api/patients/patient/${patientId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        phone: patient.phone,
                        email: patient.email,
                        emergencyContact: patient.emergencyContact,
                        address: patient.address,
                        dateOfBirth: patient.dateOfBirth,
                        gender: patient.gender,
                        bloodGroup: patient.bloodGroup
                    })
                }
            );

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(
                    errorText || "Failed to update profile"
                );
            }

            const updatedPatient = await response.json();

            setPatient(updatedPatient);
            setOriginalPatient(updatedPatient);
            setEditing(false);

            alert("Patient profile updated successfully!");
        } catch (error) {
            console.error("Error updating profile:", error);
            alert(error.message || "Unable to update profile.");
        } finally {
            setSaving(false);
        }
    };

    // CANCEL EDITING
    const handleCancel = () => {
        setPatient(originalPatient);
        setEditing(false);
    };

    // LOADING
    if (loading) {
        return (
            <div className="profile-page">
                <h2>Loading patient information...</h2>
            </div>
        );
    }

    // PATIENT NOT FOUND
    if (!patient) {
        return (
            <div className="profile-page">
                <h2>Patient information not found</h2>
                <p>Please contact hospital administration.</p>
            </div>
        );
    }

    // PAGE
    return (
        <div className="profile-page">

            <div className="profile-top">
                <div>
                    <div className="profile-label">
                        MY ACCOUNT
                    </div>

                    <h1>My Profile</h1>

                    <p>
                        View and manage your personal information.
                    </p>
                </div>

                <div className="profile-avatar-large">
                    👤
                </div>
            </div>

            <div className="profile-form-card">

                <div className="profile-card-title">

                    <div className="profile-title-icon">
                        👤
                    </div>

                    <div>
                        <h2>Patient Information</h2>

                        <p>
                            {editing
                                ? "Update your personal information."
                                : "Your registered patient information."
                            }
                        </p>
                    </div>

                </div>

                <div className="profile-form">

                    {/* PATIENT ID */}

                    <div className="profile-field">
                        <label>Patient ID</label>

                        <input
                            type="text"
                            value={patient.patientId || ""}
                            readOnly
                        />
                    </div>

                    {/* PATIENT NAME */}

                    <div className="profile-field">
                        <label>Patient Name</label>

                        <input
                            type="text"
                            value={patient.name || ""}
                            readOnly
                        />
                    </div>

                    {/* DATE OF BIRTH */}

                    <div className="profile-field">
                        <label>Date of Birth</label>

                        <input
                            type="text"
                            name="dateOfBirth"
                            value={patient.dateOfBirth || ""}
                            onChange={handleChange}
                            readOnly={!editing}
                            placeholder="Enter date of birth"
                        />
                    </div>

                    {/* GENDER */}

                    <div className="profile-field">
                        <label>Gender</label>

                        <input
                            type="text"
                            name="gender"
                            value={patient.gender || ""}
                            onChange={handleChange}
                            readOnly={!editing}
                            placeholder="Enter gender"
                        />
                    </div>

                    {/* PHONE */}

                    <div className="profile-field">
                        <label>Phone</label>

                        <input
                            type="tel"
                            name="phone"
                            value={patient.phone || ""}
                            onChange={handleChange}
                            readOnly={!editing}
                            placeholder="Enter phone number"
                        />
                    </div>

                    {/* EMAIL */}

                    <div className="profile-field">
                        <label>Email</label>

                        <input
                            type="email"
                            name="email"
                            value={patient.email || ""}
                            onChange={handleChange}
                            readOnly={!editing}
                            placeholder="Enter email"
                        />
                    </div>

                    {/* BLOOD GROUP */}

                    <div className="profile-field">
                        <label>Blood Group</label>

                        <input
                            type="text"
                            name="bloodGroup"
                            value={patient.bloodGroup || ""}
                            onChange={handleChange}
                            readOnly={!editing}
                            placeholder="Enter blood group"
                        />
                    </div>

                    {/* EMERGENCY CONTACT */}

                    <div className="profile-field">
                        <label>Emergency Contact</label>

                        <input
                            type="tel"
                            name="emergencyContact"
                            value={patient.emergencyContact || ""}
                            onChange={handleChange}
                            readOnly={!editing}
                            placeholder="Enter emergency contact"
                        />
                    </div>

                    {/* ADDRESS */}

                    <div className="profile-field profile-field-full">
                        <label>Address</label>

                        <textarea
                            name="address"
                            value={patient.address || ""}
                            onChange={handleChange}
                            readOnly={!editing}
                            placeholder="Enter your address"
                        />
                    </div>

                    {/* BUTTONS */}

                    <div className="profile-buttons">

                        {!editing ? (
                            <button
                                type="button"
                                onClick={handleEdit}
                            >
                                ✏️ Edit Profile
                            </button>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={handleSave}
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : "💾 Save Changes"
                                    }
                                </button>

                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    disabled={saving}
                                >
                                    ❌ Cancel
                                </button>
                            </>
                        )}

                    </div>

                </div>
            </div>
        </div>
    );
}

export default PatientProfile;