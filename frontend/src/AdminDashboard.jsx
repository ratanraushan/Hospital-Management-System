import { useEffect, useState } from "react";
import AdminApproval from "./AdminApproval";
import "./AdminDashboard.css";

// =========================================
// TIME HELPER
// =========================================

const appointmentTimeToInput = (time) => {
    if (!time) {
        return "";
    }

    if (/^\d{2}:\d{2}$/.test(time)) {
        return time;
    }

    if (/^\d{2}:\d{2}:\d{2}$/.test(time)) {
        return time.substring(0, 5);
    }

    return time;
};


// =========================================
// ADMIN DASHBOARD
// =========================================

function AdminDashboard() {

    const [activePage, setActivePage] = useState("dashboard");


    // =========================================
    // PATIENT STATES
    // =========================================

    const [patients, setPatients] = useState([]);
    const [loadingPatients, setLoadingPatients] = useState(false);
    const [patientError, setPatientError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [editingPatient, setEditingPatient] = useState(null);


    // =========================================
    // APPOINTMENT STATES
    // =========================================

    const [appointments, setAppointments] = useState([]);
    const [loadingAppointments, setLoadingAppointments] = useState(false);
    const [appointmentError, setAppointmentError] = useState("");

    const [editingAppointment, setEditingAppointment] = useState(null);
    const [selectedTransferDoctors, setSelectedTransferDoctors] = useState({});


    // =========================================
    // DOCTOR STATES
    // =========================================

    const [doctors, setDoctors] = useState([]);
    const [loadingDoctors, setLoadingDoctors] = useState(false);
    const [doctorError, setDoctorError] = useState("");

    const [showDoctorForm, setShowDoctorForm] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState(null);

    const [doctorForm, setDoctorForm] = useState({
        doctorId: "",
        name: "",
        specialization: "",
        qualification: "",
        phone: "",
        email: "",
        experience: "",
        availability: ""
    });


    // =========================================
    // LOGOUT
    // =========================================

    const handleLogout = () => {

        localStorage.removeItem("username");
        localStorage.removeItem("role");
        localStorage.removeItem("patientId");

        window.location.reload();
    };


    // =========================================
    // LOAD PATIENTS
    // =========================================

    const loadPatients = async () => {

        setLoadingPatients(true);
        setPatientError("");

        try {

            const response = await fetch(
                "https://hospital-management-system-production-e9d93f53.up.railway.app/api/patients"
            );

            if (!response.ok) {
                throw new Error(
                    "Failed to load patients"
                );
            }

            const data = await response.json();

            setPatients(data);

        } catch (error) {

            console.error(
                "Patient loading error:",
                error
            );

            setPatientError(
                "Unable to load patients. Make sure the backend is running."
            );

        } finally {

            setLoadingPatients(false);
        }
    };


    // =========================================
    // LOAD APPOINTMENTS
    // =========================================

    const loadAppointments = async () => {

        setLoadingAppointments(true);
        setAppointmentError("");

        try {

            const response = await fetch(
                "https://hospital-management-system-production-e9d93f53.up.railway.app/api/appointments"
            );

            if (!response.ok) {

                throw new Error(
                    "Failed to load appointments"
                );
            }

            const data = await response.json();

            setAppointments(data);

        } catch (error) {

            console.error(
                "Appointment loading error:",
                error
            );

            setAppointmentError(
                "Unable to load appointments. Make sure the backend is running."
            );

        } finally {

            setLoadingAppointments(false);
        }
    };


    // =========================================
    // LOAD DOCTORS
    // =========================================

    const loadDoctors = async () => {

        setLoadingDoctors(true);
        setDoctorError("");

        try {

            const response = await fetch(
                "https://hospital-management-system-production-e9d93f53.up.railway.app/api/doctors"
            );

            if (!response.ok) {

                throw new Error(
                    "Failed to load doctors"
                );
            }

            const data = await response.json();

            setDoctors(data);

        } catch (error) {

            console.error(
                "Doctor loading error:",
                error
            );

            setDoctorError(
                "Unable to load doctors. Make sure the backend is running."
            );

        } finally {

            setLoadingDoctors(false);
        }
    };


    // =========================================
    // INITIAL LOAD
    // =========================================

    useEffect(() => {

        loadPatients();
        loadAppointments();
        loadDoctors();

    }, []);


    // =========================================
    // RELOAD WHEN PAGE CHANGES
    // =========================================

    useEffect(() => {

        if (activePage === "patients") {
            loadPatients();
        }

        if (activePage === "appointments") {
            loadAppointments();
            loadDoctors();
        }

        if (activePage === "transfer-requests") {
            loadAppointments();
            loadDoctors();
            loadPatients();
        }

        if (activePage === "doctors") {
            loadDoctors();
        }

    }, [activePage]);


    // =========================================
    // DELETE PATIENT
    // =========================================

    const handleDeletePatient = async (
        id,
        patientName
    ) => {

        const confirmed = window.confirm(
            `Are you sure you want to delete ${patientName}?`
        );

        if (!confirmed) {
            return;
        }

        try {

            const response = await fetch(
                `https://hospital-management-system-production-e9d93f53.up.railway.app/api/patients/${id}`,
                {
                    method: "DELETE"
                }
            );

            if (!response.ok) {

                throw new Error(
                    "Failed to delete patient"
                );
            }

            alert(
                "Patient deleted successfully."
            );

            await loadPatients();

        } catch (error) {

            console.error(
                "Delete patient error:",
                error
            );

            alert(
                "Unable to delete patient. Please try again."
            );
        }
    };


    // =========================================
    // EDIT PATIENT
    // =========================================

    const handleEditPatient = (patient) => {

        setEditingPatient({
            ...patient
        });
    };


    // =========================================
    // UPDATE PATIENT FORM
    // =========================================

    const handleEditChange = (e) => {

        const {
            name,
            value
        } = e.target;

        setEditingPatient(
            (previous) => ({
                ...previous,
                [name]: value
            })
        );
    };


    // =========================================
    // SAVE PATIENT
    // =========================================

    const handleSavePatient = async (e) => {

        e.preventDefault();

        if (!editingPatient) {
            return;
        }

        try {

            const response = await fetch(
                `https://hospital-management-system-production-e9d93f53.up.railway.app/api/patients/${editingPatient.id}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(
                        editingPatient
                    )
                }
            );

            if (!response.ok) {

                throw new Error(
                    "Failed to update patient"
                );
            }

            alert(
                "Patient updated successfully."
            );

            setEditingPatient(null);

            await loadPatients();

        } catch (error) {

            console.error(
                "Update patient error:",
                error
            );

            alert(
                "Unable to update patient. Please try again."
            );
        }
    };


    // =========================================
    // START APPOINTMENT EDITING
    // =========================================

    const startAppointmentEditing = (
        appointment
    ) => {

        setEditingAppointment({
            ...appointment,

            appointmentTime:
                appointmentTimeToInput(
                    appointment.appointmentTime
                ),

            notes:
                appointment.notes || ""
        });
    };


    // =========================================
    // UPDATE APPOINTMENT FORM
    // =========================================

    const handleAppointmentChange = (appointmentId, e) => {

        const {
            name,
            value
        } = e.target;

        setEditingAppointment((previous) => {

            // If this row is already being edited, update it.
            if (
                previous
                &&
                previous.id === appointmentId
            ) {
                return {
                    ...previous,
                    [name]: value
                };
            }

            // If the admin changes a field directly, start editing
            // that exact appointment. This is important because
            // multiple appointments can belong to the same patient.
            const appointment =
                appointments.find(
                    (item) =>
                        item.id === appointmentId
                );

            if (!appointment) {
                return previous;
            }

            return {
                ...appointment,
                [name]: value
            };
        });
    };


    // =========================================
    // CHANGE DEPARTMENT WHILE EDITING
    // =========================================

    const handleAppointmentDepartmentChange = (
        appointmentId,
        e
    ) => {

        const selectedDepartment =
            e.target.value;

        setEditingAppointment((previous) => {

            const appointment =
                previous
                &&
                previous.id === appointmentId
                    ? previous
                    : appointments.find(
                        (item) =>
                            item.id === appointmentId
                    );

            if (!appointment) {
                return previous;
            }

            return {
                ...appointment,

                department:
                    selectedDepartment,

                // Important:
                // changing department means
                // the old doctor is no longer valid.
                doctorId: ""
            };
        });
    };


    // =========================================
    // GET DOCTORS FOR DEPARTMENT
    // =========================================

    const getDoctorsForDepartment = (
        department
    ) => {

        if (!department) {
            return [];
        }

        const selectedDepartment =
            department
                .toLowerCase()
                .trim();

        return doctors.filter(
            (doctor) => {

                const specialization =
                    (
                        doctor.specialization
                        ||
                        ""
                    )
                    .toLowerCase()
                    .trim();


                // Exact match
                if (
                    specialization ===
                    selectedDepartment
                ) {
                    return true;
                }


                // General Medicine
                if (
                    selectedDepartment ===
                    "general medicine"
                    &&
                    (
                        specialization ===
                        "general physician"

                        ||

                        specialization ===
                        "general medicine"

                        ||

                        specialization ===
                        "physician"

                        ||

                        specialization ===
                        "mbbs"
                    )
                ) {
                    return true;
                }


                // Dentistry
                if (
                    selectedDepartment ===
                    "dentistry"
                    &&
                    (
                        specialization ===
                        "dentist"

                        ||

                        specialization ===
                        "dentistry"
                    )
                ) {
                    return true;
                }


                return false;
            }
        );
    };


    // =========================================
    // SAVE COMPLETE APPOINTMENT
    // =========================================

    const saveAppointmentChanges = async () => {

        if (!editingAppointment) {
            return;
        }


        // -----------------------------------------
        // VALIDATE DEPARTMENT
        // -----------------------------------------

        if (
            !editingAppointment.department
            ||
            !editingAppointment.department.trim()
        ) {

            alert(
                "Please select a department."
            );

            return;
        }


        // -----------------------------------------
        // VALIDATE DOCTOR
        // -----------------------------------------

        if (
            !editingAppointment.doctorId
            ||
            !editingAppointment.doctorId.trim()
        ) {

            alert(
                "Please select a doctor."
            );

            return;
        }


        // -----------------------------------------
        // VALIDATE DATE
        // -----------------------------------------

        if (
            !editingAppointment.appointmentDate
            ||
            !editingAppointment.appointmentDate.trim()
        ) {

            alert(
                "Please select an appointment date."
            );

            return;
        }


        // -----------------------------------------
        // VALIDATE TIME
        // -----------------------------------------

        if (
            !editingAppointment.appointmentTime
            ||
            !editingAppointment.appointmentTime.trim()
        ) {

            alert(
                "Please select an appointment time."
            );

            return;
        }


        try {

            const response = await fetch(
                `https://hospital-management-system-production-e9d93f53.up.railway.app/api/appointments/${editingAppointment.id}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify(
                        editingAppointment
                    )
                }
            );


            const responseText =
                await response.text();


            let data = null;


            try {

                data =
                    responseText
                        ? JSON.parse(
                            responseText
                        )
                        : null;

            } catch (error) {

                data = null;
            }


            if (!response.ok) {

                throw new Error(
                    data?.error
                    ||
                    responseText
                    ||
                    "Failed to update appointment"
                );
            }


            alert(
                "Appointment updated successfully."
            );


            setEditingAppointment(null);

            await loadAppointments();


        } catch (error) {

            console.error(
                "Appointment update error:",
                error
            );

            alert(
                error.message
                ||
                "Unable to update appointment."
            );
        }
    };


    // =========================================
    // UPDATE APPOINTMENT STATUS
    // =========================================

    const updateAppointmentStatus = async (
        id,
        status
    ) => {

        const actionText =
            status === "Confirmed"
                ? "confirm"
                : "reject";


        const confirmed =
            window.confirm(
                `Are you sure you want to ${actionText} this appointment?`
            );


        if (!confirmed) {
            return;
        }


        try {

            const response = await fetch(
                `https://hospital-management-system-production-e9d93f53.up.railway.app/api/appointments/${id}/status`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        status: status
                    })
                }
            );


            const responseText =
                await response.text();


            if (!response.ok) {

                let message =
                    responseText;

                try {

                    const data =
                        JSON.parse(
                            responseText
                        );

                    message =
                        data.error
                        ||
                        data.message
                        ||
                        responseText;

                } catch (error) {
                    // Keep text response
                }


                throw new Error(
                    message
                    ||
                    "Failed to update appointment status"
                );
            }


            await loadAppointments();


            alert(
                status === "Confirmed"
                    ? "Appointment confirmed successfully."
                    : "Appointment rejected successfully."
            );


        } catch (error) {

            console.error(
                "Appointment status error:",
                error
            );

            alert(
                error.message
                ||
                "Unable to update appointment status."
            );
        }
    };


    // =========================================
    // APPROVE OR REJECT TRANSFER REQUEST
    // =========================================

    const handleTransferDecision = async (id, decision) => {

        const confirmed = window.confirm(
            `Are you sure you want to ${decision.toLowerCase()} this transfer request?`
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `https://hospital-management-system-production-e9d93f53.up.railway.app/api/appointments/${id}/transfer-decision`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ decision })
                }
            );

            const responseText = await response.text();
            let data = null;

            try {
                data = responseText ? JSON.parse(responseText) : null;
            } catch (error) {
                data = null;
            }

            if (!response.ok) {
                throw new Error(
                    data?.error || responseText || "Unable to update transfer request"
                );
            }

            alert(
                decision === "Approved"
                    ? "Transfer request approved. Now select a new doctor."
                    : "Transfer request rejected."
            );

            await loadAppointments();

        } catch (error) {
            console.error("Transfer decision error:", error);
            alert(error.message || "Unable to process transfer request.");
        }
    };


    // =========================================
    // ASSIGN NEW DOCTOR AFTER APPROVAL
    // =========================================

    const handleAssignTransferDoctor = async (appointmentId) => {

        const newDoctorId = selectedTransferDoctors[appointmentId];

        if (!newDoctorId) {
            alert("Please select a new doctor.");
            return;
        }

        try {
            const response = await fetch(
                `https://hospital-management-system-production-e9d93f53.up.railway.app/api/appointments/${appointmentId}/transfer-doctor`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ doctorId: newDoctorId })
                }
            );

            const responseText = await response.text();
            let data = null;

            try {
                data = responseText ? JSON.parse(responseText) : null;
            } catch (error) {
                data = null;
            }

            if (!response.ok) {
                throw new Error(
                    data?.error || responseText || "Unable to assign new doctor"
                );
            }

            alert("Appointment successfully transferred to the new doctor.");

            setSelectedTransferDoctors((previous) => {
                const updated = { ...previous };
                delete updated[appointmentId];
                return updated;
            });

            await loadAppointments();

        } catch (error) {
            console.error("Transfer doctor assignment error:", error);
            alert(error.message || "Unable to assign new doctor.");
        }
    };


    // =========================================
    // DOCTOR FORM CHANGE
    // =========================================

    const handleDoctorChange = (e) => {

        const {
            name,
            value
        } = e.target;

        setDoctorForm(
            (previous) => ({
                ...previous,
                [name]: value
            })
        );
    };


    // =========================================
    // OPEN ADD DOCTOR FORM
    // =========================================

    const openAddDoctor = () => {

        setEditingDoctor(null);

        setDoctorForm({
            doctorId: "",
            name: "",
            specialization: "",
            qualification: "",
            phone: "",
            email: "",
            experience: "",
            availability: ""
        });

        setShowDoctorForm(true);
    };


    // =========================================
    // OPEN EDIT DOCTOR FORM
    // =========================================

    const openEditDoctor = (doctor) => {

        setEditingDoctor(doctor);

        setDoctorForm({
            doctorId:
                doctor.doctorId || "",

            name:
                doctor.name || "",

            specialization:
                doctor.specialization || "",

            qualification:
                doctor.qualification || "",

            phone:
                doctor.phone || "",

            email:
                doctor.email || "",

            experience:
                doctor.experience || "",

            availability:
                doctor.availability || ""
        });

        setShowDoctorForm(true);
    };


    // =========================================
    // SAVE DOCTOR
    // =========================================

    const handleSaveDoctor = async (e) => {

        e.preventDefault();


        if (!doctorForm.doctorId.trim()) {

            alert(
                "Doctor ID is required."
            );

            return;
        }


        if (!doctorForm.name.trim()) {

            alert(
                "Doctor name is required."
            );

            return;
        }


        try {

            const url =
                editingDoctor

                    ? `https://hospital-management-system-production-e9d93f53.up.railway.app/api/doctors/${editingDoctor.id}`

                    : "https://hospital-management-system-production-e9d93f53.up.railway.app/api/doctors";


            const method =
                editingDoctor
                    ? "PUT"
                    : "POST";


            const response =
                await fetch(
                    url,
                    {
                        method: method,

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify(
                            doctorForm
                        )
                    }
                );


            const responseText =
                await response.text();


            let data = null;


            try {

                data =
                    responseText
                        ? JSON.parse(
                            responseText
                        )
                        : null;

            } catch (error) {

                data = null;
            }


            if (!response.ok) {

                throw new Error(
                    data?.error
                    ||
                    responseText
                    ||
                    "Unable to save doctor"
                );
            }


            alert(
                editingDoctor
                    ? "Doctor updated successfully."
                    : "Doctor added successfully."
            );


            setShowDoctorForm(false);
            setEditingDoctor(null);


            setDoctorForm({
                doctorId: "",
                name: "",
                specialization: "",
                qualification: "",
                phone: "",
                email: "",
                experience: "",
                availability: ""
            });


            await loadDoctors();


        } catch (error) {

            console.error(
                "Doctor save error:",
                error
            );

            alert(
                error.message
                ||
                "Unable to save doctor."
            );
        }
    };


    // =========================================
    // DELETE DOCTOR
    // =========================================

    const handleDeleteDoctor = async (
        id,
        doctorName
    ) => {

        const confirmed =
            window.confirm(
                `Are you sure you want to delete Dr. ${doctorName}?`
            );


        if (!confirmed) {
            return;
        }


        try {

            const response =
                await fetch(
                    `https://hospital-management-system-production-e9d93f53.up.railway.app/api/doctors/${id}`,
                    {
                        method: "DELETE"
                    }
                );


            if (!response.ok) {

                throw new Error(
                    "Failed to delete doctor"
                );
            }


            alert(
                "Doctor deleted successfully."
            );


            await loadDoctors();


        } catch (error) {

            console.error(
                "Delete doctor error:",
                error
            );

            alert(
                "Unable to delete doctor. Please try again."
            );
        }
    };


    // =========================================
    // FILTER PATIENTS
    // =========================================

    const filteredPatients =
        patients.filter(
            (patient) => {

                const search =
                    searchTerm
                        .toLowerCase()
                        .trim();


                if (!search) {
                    return true;
                }


                return (

                    (patient.patientId || "")
                        .toLowerCase()
                        .includes(search)

                    ||

                    (patient.name || "")
                        .toLowerCase()
                        .includes(search)

                    ||

                    (patient.phone || "")
                        .toLowerCase()
                        .includes(search)

                    ||

                    (patient.email || "")
                        .toLowerCase()
                        .includes(search)
                );
            }
        );


    // =========================================
    // PAGE TITLE
    // =========================================

    const getPageTitle = () => {

        if (
            activePage ===
            "dashboard"
        ) {

            return "Admin Dashboard";
        }

        if (activePage === "transfer-requests") {
            return "Transfer Requests";
        }

        return (
            activePage
                .charAt(0)
                .toUpperCase()
            +
            activePage.slice(1)
        );
    };


    // =========================================
    // RENDER
    // =========================================

    return (

        <div className="admin-dashboard">


            {/* =========================================
                SIDEBAR
            ========================================= */}

            <aside className="admin-sidebar">


                <div className="admin-logo">

                    <div className="admin-logo-icon">
                        🏥
                    </div>


                    <div>

                        <strong>
                            MEDCARE
                        </strong>

                        <span>
                            Hospital
                        </span>

                    </div>

                </div>


                <div className="admin-section-title">
                    ADMIN PORTAL
                </div>


                <nav className="admin-menu">


                    <button
                        className={
                            activePage ===
                            "dashboard"
                                ? "admin-menu-active"
                                : ""
                        }

                        onClick={() =>
                            setActivePage(
                                "dashboard"
                            )
                        }
                    >

                        <span>
                            📊
                        </span>

                        <span>
                            Dashboard
                        </span>

                    </button>


                    <button
                        className={
                            activePage ===
                            "patients"
                                ? "admin-menu-active"
                                : ""
                        }

                        onClick={() =>
                            setActivePage(
                                "patients"
                            )
                        }
                    >

                        <span>
                            👥
                        </span>

                        <span>
                            Patients
                        </span>

                    </button>


                    <button
                        className={
                            activePage ===
                            "appointments"
                                ? "admin-menu-active"
                                : ""
                        }

                        onClick={() =>
                            setActivePage(
                                "appointments"
                            )
                        }
                    >

                        <span>
                            📅
                        </span>

                        <span>
                            Appointments
                        </span>

                    </button>


                    <button
                        className={
                            activePage === "transfer-requests"
                                ? "admin-menu-active"
                                : ""
                        }
                        onClick={() => setActivePage("transfer-requests")}
                    >
                        <span>🔄</span>
                        <span>Transfer Requests</span>
                        {appointments.filter(
                            (appointment) => appointment.transferRequested === true
                        ).length > 0 && (
                            <span style={{
                                marginLeft: "auto",
                                background: "#ef4444",
                                color: "white",
                                borderRadius: "50%",
                                padding: "3px 7px",
                                fontSize: "11px"
                            }}>
                                {appointments.filter(
                                    (appointment) => appointment.transferRequested === true
                                ).length}
                            </span>
                        )}
                    </button>


                    <button
                        className={
                            activePage ===
                            "doctors"
                                ? "admin-menu-active"
                                : ""
                        }

                        onClick={() =>
                            setActivePage(
                                "doctors"
                            )
                        }
                    >

                        <span>
                            👨‍⚕️
                        </span>

                        <span>
                            Doctors
                        </span>

                    </button>


                    <button
                        className={
                            activePage ===
                            "prescriptions"
                                ? "admin-menu-active"
                                : ""
                        }

                        onClick={() =>
                            setActivePage(
                                "prescriptions"
                            )
                        }
                    >

                        <span>
                            💊
                        </span>

                        <span>
                            Prescriptions
                        </span>

                    </button>


                    <button
                        className={
                            activePage ===
                            "pharmacy"
                                ? "admin-menu-active"
                                : ""
                        }

                        onClick={() =>
                            setActivePage(
                                "pharmacy"
                            )
                        }
                    >

                        <span>
                            🏪
                        </span>

                        <span>
                            Pharmacy
                        </span>

                    </button>
                                        <button
                        className={
                            activePage === "admin-approval"
                                ? "admin-menu-active"
                                : ""
                        }

                        onClick={() =>
                            setActivePage("admin-approval")
                        }
                    >

                        <span>
                            🛡️
                        </span>

                        <span>
                            Admin Approval
                        </span>

                    </button>


                </nav>


                <div className="admin-sidebar-bottom">


                    <button
                        className="admin-logout"

                        onClick={
                            handleLogout
                        }
                    >

                        <span>
                            🚪
                        </span>

                        <span>
                            Logout
                        </span>

                    </button>


                </div>


            </aside>


            {/* =========================================
                MAIN CONTENT
            ========================================= */}

            <main className="admin-main">


                {/* =========================================
                    TOP BAR
                ========================================= */}

                <header className="admin-topbar">


                    <div>

                        <p className="admin-small-title">
                            MEDCARE ADMINISTRATION
                        </p>


                        <h1>
                            {
                                getPageTitle()
                            }
                        </h1>

                    </div>


                    <div className="admin-user">


                        <div className="admin-user-icon">
                            🛡️
                        </div>


                        <div>

                            <strong>
                                {
                                    localStorage.getItem(
                                        "username"
                                    )
                                    ||
                                    "Admin"
                                }
                            </strong>


                            <span>
                                Administrator
                            </span>

                        </div>


                    </div>


                </header>


                {/* =========================================
                    DASHBOARD
                ========================================= */}

                {activePage === "dashboard" && (

                    <>


                        <div className="admin-welcome">


                            <div>

                                <p>
                                    WELCOME BACK
                                </p>


                                <h2>
                                    Hospital Administration
                                </h2>


                                <span>
                                    Manage MEDCARE Hospital operations
                                    from one place.
                                </span>

                            </div>


                            <div className="admin-welcome-icon">
                                🏥
                            </div>


                        </div>


                        <div className="admin-stats">


                            <div
                                className="admin-stat-card"

                                onClick={() =>
                                    setActivePage(
                                        "patients"
                                    )
                                }

                                style={{
                                    cursor: "pointer"
                                }}
                            >

                                <div className="admin-stat-icon blue">
                                    👥
                                </div>


                                <div>

                                    <span>
                                        Total Patients
                                    </span>


                                    <strong>
                                        {
                                            patients.length
                                        }
                                    </strong>

                                </div>


                            </div>


                            <div
                                className="admin-stat-card"

                                onClick={() =>
                                    setActivePage(
                                        "appointments"
                                    )
                                }

                                style={{
                                    cursor: "pointer"
                                }}
                            >

                                <div className="admin-stat-icon green">
                                    📅
                                </div>


                                <div>

                                    <span>
                                        Appointments
                                    </span>


                                    <strong>
                                        {
                                            appointments.length
                                        }
                                    </strong>

                                </div>


                            </div>


                            <div
                                className="admin-stat-card"

                                onClick={() =>
                                    setActivePage(
                                        "doctors"
                                    )
                                }

                                style={{
                                    cursor: "pointer"
                                }}
                            >

                                <div className="admin-stat-icon purple">
                                    👨‍⚕️
                                </div>


                                <div>

                                    <span>
                                        Doctors
                                    </span>


                                    <strong>
                                        {
                                            doctors.length
                                        }
                                    </strong>

                                </div>


                            </div>


                            <div
                                className="admin-stat-card"

                                onClick={() =>
                                    setActivePage(
                                        "prescriptions"
                                    )
                                }

                                style={{
                                    cursor: "pointer"
                                }}
                            >

                                <div className="admin-stat-icon orange">
                                    💊
                                </div>


                                <div>

                                    <span>
                                        Prescriptions
                                    </span>


                                    <strong>
                                        0
                                    </strong>

                                </div>


                            </div>


                        </div>


                        <section className="admin-section">


                            <div className="admin-section-header">


                                <div>

                                    <h2>
                                        Quick Actions
                                    </h2>


                                    <p>
                                        Manage important hospital activities.
                                    </p>

                                </div>


                            </div>


                            <div className="admin-action-grid">


                                <button
                                    onClick={() =>
                                        setActivePage(
                                            "appointments"
                                        )
                                    }
                                >

                                    <span>
                                        📅
                                    </span>


                                    <div>

                                        <strong>
                                            Manage Appointments
                                        </strong>


                                        <small>
                                            View and manage patient appointments
                                        </small>

                                    </div>


                                    <b>
                                        →
                                    </b>

                                </button>


                                <button
                                    onClick={() =>
                                        setActivePage(
                                            "patients"
                                        )
                                    }
                                >

                                    <span>
                                        👥
                                    </span>


                                    <div>

                                        <strong>
                                            Manage Patients
                                        </strong>


                                        <small>
                                            View registered patients
                                        </small>

                                    </div>


                                    <b>
                                        →
                                    </b>

                                </button>


                                <button
                                    onClick={() =>
                                        setActivePage(
                                            "doctors"
                                        )
                                    }
                                >

                                    <span>
                                        👨‍⚕️
                                    </span>


                                    <div>

                                        <strong>
                                            Manage Doctors
                                        </strong>


                                        <small>
                                            Add and manage hospital doctors
                                        </small>

                                    </div>


                                    <b>
                                        →
                                    </b>

                                </button>


                                <button
                                    onClick={() =>
                                        setActivePage(
                                            "prescriptions"
                                        )
                                    }
                                >

                                    <span>
                                        💊
                                    </span>


                                    <div>

                                        <strong>
                                            Prescriptions
                                        </strong>


                                        <small>
                                            Manage patient prescriptions
                                        </small>

                                    </div>


                                    <b>
                                        →
                                    </b>

                                </button>


                            </div>


                        </section>


                    </>

                )}


                {/* =========================================
                    PATIENT MANAGEMENT
                ========================================= */}

                {activePage === "patients" && (

                    <section className="admin-patient-page">


                        <div className="admin-page-card">


                            <div>

                                <p className="admin-page-label">
                                    PATIENT MANAGEMENT
                                </p>


                                <h2>
                                    Registered Patients
                                </h2>


                                <span>
                                    View, search, edit and manage
                                    registered MEDCARE patients.
                                </span>

                            </div>


                            <button
                                className="admin-refresh-button"

                                onClick={
                                    loadPatients
                                }
                            >

                                🔄 Refresh

                            </button>


                        </div>


                        <div className="admin-patient-toolbar">


                            <div className="admin-search-box">


                                <span>
                                    🔍
                                </span>


                                <input
                                    type="text"

                                    placeholder="Search by Patient ID, name, phone or email..."

                                    value={
                                        searchTerm
                                    }

                                    onChange={(e) =>
                                        setSearchTerm(
                                            e.target.value
                                        )
                                    }
                                />


                            </div>


                            <div className="admin-patient-count">

                                Showing{" "}

                                <strong>
                                    {
                                        filteredPatients.length
                                    }
                                </strong>

                                {" "}of{" "}

                                <strong>
                                    {
                                        patients.length
                                    }
                                </strong>

                            </div>


                        </div>


                        {
                            patientError && (

                                <div className="admin-error-box">

                                    ⚠️{" "}
                                    {patientError}

                                </div>

                            )
                        }


                        {
                            loadingPatients ? (

                                <div className="admin-loading-box">

                                    <div className="admin-loading-icon">
                                        ⏳
                                    </div>


                                    <h3>
                                        Loading patients...
                                    </h3>


                                    <p>
                                        Please wait while MEDCARE retrieves
                                        patient records.
                                    </p>

                                </div>

                            ) : (

                                <div className="admin-patient-table-card">


                                    {
                                        filteredPatients.length === 0 ? (

                                            <div className="admin-empty-box">

                                                <div>
                                                    👥
                                                </div>


                                                <h3>
                                                    No Patients Found
                                                </h3>


                                                <p>

                                                    {
                                                        patients.length === 0
                                                            ? "No patient records are available in the database."
                                                            : "No patient matches your search."
                                                    }

                                                </p>

                                            </div>

                                        ) : (

                                            <div className="admin-table-wrapper">


                                                <table className="admin-patient-table">


                                                    <thead>

                                                        <tr>

                                                            <th>
                                                                Patient ID
                                                            </th>

                                                            <th>
                                                                Patient Name
                                                            </th>

                                                            <th>
                                                                Date of Birth
                                                            </th>

                                                            <th>
                                                                Gender
                                                            </th>

                                                            <th>
                                                                Phone
                                                            </th>

                                                            <th>
                                                                Blood Group
                                                            </th>

                                                            <th>
                                                                Email
                                                            </th>

                                                            <th>
                                                                Actions
                                                            </th>

                                                        </tr>

                                                    </thead>


                                                    <tbody>

                                                        {
                                                            filteredPatients.map(
                                                                (patient) => (

                                                                    <tr
                                                                        key={
                                                                            patient.id
                                                                        }
                                                                    >

                                                                        <td>

                                                                            <strong className="patient-id-badge">

                                                                                {
                                                                                    patient.patientId
                                                                                }

                                                                            </strong>

                                                                        </td>


                                                                        <td>
                                                                            {
                                                                                patient.name
                                                                            }
                                                                        </td>


                                                                        <td>
                                                                            {
                                                                                patient.dateOfBirth
                                                                            }
                                                                        </td>


                                                                        <td>
                                                                            {
                                                                                patient.gender
                                                                            }
                                                                        </td>


                                                                        <td>
                                                                            {
                                                                                patient.phone
                                                                            }
                                                                        </td>


                                                                        <td>

                                                                            <span className="blood-group-badge">

                                                                                {
                                                                                    patient.bloodGroup
                                                                                    ||
                                                                                    "N/A"
                                                                                }

                                                                            </span>

                                                                        </td>


                                                                        <td>
                                                                            {
                                                                                patient.email
                                                                            }
                                                                        </td>


                                                                        <td>

                                                                            <div className="admin-table-actions">


                                                                                <button
                                                                                    className="admin-edit-button"

                                                                                    onClick={() =>
                                                                                        handleEditPatient(
                                                                                            patient
                                                                                        )
                                                                                    }
                                                                                >

                                                                                    ✏️ Edit

                                                                                </button>


                                                                                <button
                                                                                    className="admin-delete-button"

                                                                                    onClick={() =>
                                                                                        handleDeletePatient(
                                                                                            patient.id,
                                                                                            patient.name
                                                                                        )
                                                                                    }
                                                                                >

                                                                                    🗑️ Delete

                                                                                </button>


                                                                            </div>

                                                                        </td>

                                                                    </tr>

                                                                )
                                                            )
                                                        }

                                                    </tbody>


                                                </table>


                                            </div>

                                        )
                                    }


                                </div>

                            )
                        }


                    </section>

                )}


                {/* =========================================
                    EDIT PATIENT MODAL
                ========================================= */}

                {editingPatient && (

                    <div className="admin-modal-overlay">


                        <div className="admin-edit-modal">


                            <div className="admin-modal-header">


                                <div>

                                    <p>
                                        EDIT PATIENT
                                    </p>


                                    <h2>
                                        {
                                            editingPatient.name
                                        }
                                    </h2>

                                </div>


                                <button
                                    className="admin-modal-close"

                                    onClick={() =>
                                        setEditingPatient(
                                            null
                                        )
                                    }
                                >

                                    ×

                                </button>


                            </div>


                            <form
                                className="admin-edit-form"

                                onSubmit={
                                    handleSavePatient
                                }
                            >


                                <div className="admin-edit-field">

                                    <label>
                                        Patient ID
                                    </label>


                                    <input
                                        name="patientId"

                                        value={
                                            editingPatient.patientId
                                            ||
                                            ""
                                        }

                                        onChange={
                                            handleEditChange
                                        }

                                    />

                                </div>


                                <div className="admin-edit-field">

                                    <label>
                                        Full Name
                                    </label>


                                    <input
                                        name="name"

                                        value={
                                            editingPatient.name
                                            ||
                                            ""
                                        }

                                        onChange={
                                            handleEditChange
                                        }

                                    />

                                </div>


                                <div className="admin-edit-field">

                                    <label>
                                        Date of Birth
                                    </label>


                                    <input
                                        type="date"

                                        name="dateOfBirth"

                                        value={
                                            editingPatient.dateOfBirth
                                            ||
                                            ""
                                        }

                                        onChange={
                                            handleEditChange
                                        }

                                    />

                                </div>


                                <div className="admin-edit-field">

                                    <label>
                                        Gender
                                    </label>


                                    <select
                                        name="gender"

                                        value={
                                            editingPatient.gender
                                            ||
                                            ""
                                        }

                                        onChange={
                                            handleEditChange
                                        }
                                    >

                                        <option value="">
                                            Select Gender
                                        </option>

                                        <option value="Male">
                                            Male
                                        </option>

                                        <option value="Female">
                                            Female
                                        </option>

                                        <option value="Other">
                                            Other
                                        </option>

                                    </select>

                                </div>


                                <div className="admin-edit-field">

                                    <label>
                                        Phone
                                    </label>


                                    <input
                                        name="phone"

                                        value={
                                            editingPatient.phone
                                            ||
                                            ""
                                        }

                                        onChange={
                                            handleEditChange
                                        }

                                    />

                                </div>


                                <div className="admin-edit-field">

                                    <label>
                                        Email
                                    </label>


                                    <input
                                        type="email"

                                        name="email"

                                        value={
                                            editingPatient.email
                                            ||
                                            ""
                                        }

                                        onChange={
                                            handleEditChange
                                        }

                                    />

                                </div>


                                <div className="admin-edit-field">

                                    <label>
                                        Blood Group
                                    </label>


                                    <input
                                        name="bloodGroup"

                                        value={
                                            editingPatient.bloodGroup
                                            ||
                                            ""
                                        }

                                        onChange={
                                            handleEditChange
                                        }

                                    />

                                </div>


                                <div className="admin-edit-field">

                                    <label>
                                        Emergency Contact
                                    </label>


                                    <input
                                        name="emergencyContact"

                                        value={
                                            editingPatient.emergencyContact
                                            ||
                                            ""
                                        }

                                        onChange={
                                            handleEditChange
                                        }

                                    />

                                </div>


                                <div className="admin-edit-field admin-edit-full">

                                    <label>
                                        Address
                                    </label>


                                    <textarea
                                        name="address"

                                        value={
                                            editingPatient.address
                                            ||
                                            ""
                                        }

                                        onChange={
                                            handleEditChange
                                        }

                                    />

                                </div>


                                <div className="admin-modal-actions">


                                    <button
                                        type="button"

                                        className="admin-cancel-button"

                                        onClick={() =>
                                            setEditingPatient(
                                                null
                                            )
                                        }
                                    >

                                        Cancel

                                    </button>


                                    <button
                                        type="submit"

                                        className="admin-save-button"
                                    >

                                        💾 Save Changes

                                    </button>


                                </div>


                            </form>


                        </div>


                    </div>

                )}


                {/* =========================================
                    APPOINTMENT MANAGEMENT
                ========================================= */}

                {activePage === "appointments" && (

                    <section className="admin-patient-page">


                        <div className="admin-page-card">


                            <div>

                                <p className="admin-page-label">
                                    APPOINTMENT MANAGEMENT
                                </p>


                                <h2>
                                    Hospital Appointments
                                </h2>


                                <span>
                                    Review requests, assign department and doctor,
                                    set final date/time, add notes and confirm appointments.
                                </span>

                            </div>


                            <button
                                className="admin-refresh-button"

                                onClick={
                                    loadAppointments
                                }
                            >

                                🔄 Refresh

                            </button>


                        </div>


                        {
                            appointmentError && (

                                <div className="admin-error-box">

                                    ⚠️{" "}
                                    {appointmentError}

                                </div>

                            )
                        }


                        {
                            loadingAppointments ? (

                                <div className="admin-loading-box">

                                    <div className="admin-loading-icon">
                                        ⏳
                                    </div>


                                    <h3>
                                        Loading appointments...
                                    </h3>


                                    <p>
                                        Please wait while MEDCARE retrieves
                                        appointment records.
                                    </p>

                                </div>

                            ) : appointments.length === 0 ? (

                                <div className="admin-empty-box">

                                    <div>
                                        📅
                                    </div>


                                    <h3>
                                        No Appointments Found
                                    </h3>


                                    <p>
                                        There are currently no appointments
                                        in the system.
                                    </p>

                                </div>

                            ) : (

                                <div className="admin-patient-table-card">


                                    <div className="admin-table-wrapper">


                                        <table className="admin-patient-table">


                                            <thead>

                                                <tr>

                                                    <th>
                                                        Patient ID
                                                    </th>

                                                    <th>
                                                        Department
                                                    </th>

                                                    <th>
                                                        Doctor
                                                    </th>

                                                    <th>
                                                        Date
                                                    </th>

                                                    <th>
                                                        Time
                                                    </th>

                                                    <th>
                                                        Reason
                                                    </th>

                                                    <th>
                                                        Notes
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

                                                {
                                                    appointments.map(
                                                        (appointment) => {

                                                            const isEditing =
                                                                editingAppointment
                                                                &&
                                                                editingAppointment.id ===
                                                                appointment.id;


                                                            const currentAppointment =
                                                                isEditing
                                                                    ? editingAppointment
                                                                    : appointment;


                                                            const department =
                                                                currentAppointment.department
                                                                ||
                                                                "";


                                                            const departmentDoctors =
                                                                getDoctorsForDepartment(
                                                                    department
                                                                );


                                                            const appointmentStatus =
                                                                appointment.status
                                                                ||
                                                                "Pending";


                                                            // Paid is considered
                                                            // an appointment request
                                                            // waiting for Admin processing.
                                                            const isAwaitingAdmin =
                                                                appointmentStatus ===
                                                                    "Pending"
                                                                ||
                                                                appointmentStatus ===
                                                                    "Paid";


                                                            return (

                                                                <tr
                                                                    key={
                                                                        appointment.id
                                                                    }
                                                                >


                                                                    {/* =================================
                                                                        PATIENT
                                                                    ================================= */}

                                                                    <td>

                                                                        <strong className="patient-id-badge">

                                                                            {
                                                                                appointment.patientId
                                                                            }

                                                                        </strong>

                                                                    </td>


                                                                    {/* =================================
                                                                        DEPARTMENT
                                                                    ================================= */}

                                                                    <td>

                                                                        <select

                                                                            name="department"

                                                                            value={
                                                                                currentAppointment.department
                                                                                ||
                                                                                ""
                                                                            }

                                                                            onChange={(e) =>
                                                                                handleAppointmentDepartmentChange(
                                                                                    appointment.id,
                                                                                    e
                                                                                )
                                                                            }

                                                                            style={{
                                                                                padding: "8px",
                                                                                borderRadius: "6px",
                                                                                border: "1px solid #ccc",
                                                                                minWidth: "160px"
                                                                            }}

                                                                        >

                                                                            <option value="">
                                                                                Select Department
                                                                            </option>


                                                                            <option value="General Medicine">
                                                                                General Medicine
                                                                            </option>


                                                                            <option value="Cardiology">
                                                                                Cardiology
                                                                            </option>


                                                                            <option value="Orthopedics">
                                                                                Orthopedics
                                                                            </option>


                                                                            <option value="Neurology">
                                                                                Neurology
                                                                            </option>


                                                                            <option value="Ophthalmology">
                                                                                Ophthalmology
                                                                            </option>


                                                                            <option value="Pediatrics">
                                                                                Pediatrics
                                                                            </option>


                                                                            <option value="Gynecology">
                                                                                Gynecology
                                                                            </option>


                                                                            <option value="Dermatology">
                                                                                Dermatology
                                                                            </option>


                                                                            <option value="ENT">
                                                                                ENT
                                                                            </option>


                                                                            <option value="Dentistry">
                                                                                Dentistry
                                                                            </option>


                                                                        </select>

                                                                    </td>


                                                                    {/* =================================
                                                                        DOCTOR
                                                                    ================================= */}

                                                                    <td>

                                                                        <select

                                                                            name="doctorId"

                                                                            value={
                                                                                currentAppointment.doctorId
                                                                                ||
                                                                                ""
                                                                            }

                                                                            disabled={
                                                                                !currentAppointment.department
                                                                            }

                                                                            onChange={(e) =>
                                                                                handleAppointmentChange(
                                                                                    appointment.id,
                                                                                    e
                                                                                )
                                                                            }

                                                                            style={{
                                                                                padding: "8px",
                                                                                borderRadius: "6px",
                                                                                border: "1px solid #ccc",
                                                                                minWidth: "190px"
                                                                            }}

                                                                        >

                                                                            <option value="">
                                                                                {
                                                                                    currentAppointment.department
                                                                                        ? "Select Doctor"
                                                                                        : "Select Department First"
                                                                                }
                                                                            </option>


                                                                            {
                                                                                departmentDoctors.length ===
                                                                                    0
                                                                                    &&
                                                                                    currentAppointment.department
                                                                                    && (

                                                                                        <option
                                                                                            value=""
                                                                                            disabled
                                                                                        >
                                                                                            No matching doctor found
                                                                                        </option>

                                                                                    )
                                                                            }


                                                                            {
                                                                                departmentDoctors.map(
                                                                                    (doctor) => (

                                                                                        <option

                                                                                            key={
                                                                                                doctor.id
                                                                                            }

                                                                                            value={
                                                                                                doctor.doctorId
                                                                                            }

                                                                                        >

                                                                                            Dr.{" "}
                                                                                            {
                                                                                                doctor.name
                                                                                            }

                                                                                        </option>

                                                                                    )
                                                                                )
                                                                            }


                                                                        </select>

                                                                    </td>


                                                                    {/* =================================
                                                                        DATE
                                                                    ================================= */}

                                                                    <td>

                                                                        <input

                                                                            type="date"

                                                                            name="appointmentDate"

                                                                            value={
                                                                                currentAppointment.appointmentDate
                                                                                ||
                                                                                ""
                                                                            }

                                                                            onChange={(e) =>
                                                                                handleAppointmentChange(
                                                                                    appointment.id,
                                                                                    e
                                                                                )
                                                                            }

                                                                            min={
                                                                                new Date()
                                                                                    .toISOString()
                                                                                    .split("T")[0]
                                                                            }

                                                                            style={{
                                                                                padding: "8px",
                                                                                borderRadius: "6px",
                                                                                border: "1px solid #ccc"
                                                                            }}

                                                                        />

                                                                    </td>


                                                                    {/* =================================
                                                                        TIME
                                                                    ================================= */}

                                                                    <td>

                                                                        <input

                                                                            type="time"

                                                                            name="appointmentTime"

                                                                            value={
                                                                                appointmentTimeToInput(
                                                                                    currentAppointment.appointmentTime
                                                                                )
                                                                            }

                                                                            onChange={(e) =>
                                                                                handleAppointmentChange(
                                                                                    appointment.id,
                                                                                    e
                                                                                )
                                                                            }

                                                                            style={{
                                                                                padding: "8px",
                                                                                borderRadius: "6px",
                                                                                border: "1px solid #ccc"
                                                                            }}

                                                                        />

                                                                    </td>


                                                                    {/* =================================
                                                                        REASON
                                                                    ================================= */}

                                                                    <td>

                                                                        <div
                                                                            style={{
                                                                                minWidth: "180px",
                                                                                maxWidth: "260px",
                                                                                whiteSpace: "normal"
                                                                            }}
                                                                        >

                                                                            {
                                                                                appointment.reason
                                                                                ||
                                                                                "N/A"
                                                                            }

                                                                        </div>

                                                                    </td>


                                                                    {/* =================================
                                                                        NOTES
                                                                    ================================= */}

                                                                    <td>

                                                                        <textarea

                                                                            name="notes"

                                                                            value={
                                                                                currentAppointment.notes
                                                                                ||
                                                                                ""
                                                                            }

                                                                            placeholder="Admin notes..."

                                                                            rows="2"

                                                                            onChange={(e) =>
                                                                                handleAppointmentChange(
                                                                                    appointment.id,
                                                                                    e
                                                                                )
                                                                            }

                                                                            style={{
                                                                                padding: "8px",
                                                                                borderRadius: "6px",
                                                                                border: "1px solid #ccc",
                                                                                minWidth: "190px",
                                                                                resize: "vertical"
                                                                            }}

                                                                        />

                                                                    </td>


                                                                    {/* =================================
                                                                        STATUS
                                                                    ================================= */}

                                                                    <td>

                                                                        <span
                                                                            style={{
                                                                                display: "inline-block",
                                                                                padding: "6px 10px",
                                                                                borderRadius: "20px",
                                                                                fontSize: "12px",
                                                                                fontWeight: "600",
                                                                                background:
                                                                                    appointmentStatus === "Confirmed"
                                                                                        ? "#dcfce7"
                                                                                        : appointmentStatus === "Rejected"
                                                                                            ? "#fee2e2"
                                                                                            : appointmentStatus === "Completed"
                                                                                                ? "#dbeafe"
                                                                                                : "#fef3c7",
                                                                                color:
                                                                                    appointmentStatus === "Confirmed"
                                                                                        ? "#166534"
                                                                                        : appointmentStatus === "Rejected"
                                                                                            ? "#991b1b"
                                                                                            : appointmentStatus === "Completed"
                                                                                                ? "#1e40af"
                                                                                                : "#92400e"
                                                                            }}
                                                                        >

                                                                            {
                                                                                appointmentStatus
                                                                            }

                                                                        </span>

                                                                    </td>


                                                                    {/* =================================
                                                                        ACTIONS
                                                                    ================================= */}

                                                                    <td>

                                                                        <div
                                                                            className="admin-table-actions"

                                                                            style={{
                                                                                display: "flex",
                                                                                flexDirection: "column",
                                                                                gap: "6px"
                                                                            }}
                                                                        >


                                                                            {/* SAVE / EDIT */}

                                                                            {
                                                                                isEditing ? (

                                                                                    <button

                                                                                        className="admin-save-button"

                                                                                        onClick={
                                                                                            saveAppointmentChanges
                                                                                        }

                                                                                    >

                                                                                        💾 Save

                                                                                    </button>

                                                                                ) : (

                                                                                    <button

                                                                                        className="admin-edit-button"

                                                                                        onClick={() =>
                                                                                            startAppointmentEditing(
                                                                                                appointment
                                                                                            )
                                                                                        }

                                                                                    >

                                                                                        ✏️ Edit

                                                                                    </button>

                                                                                )
                                                                            }


                                                                            {/* CONFIRM / REJECT */}

                                                                            {
                                                                                isAwaitingAdmin
                                                                                && (

                                                                                    <>

                                                                                        <button

                                                                                            className="admin-edit-button"

                                                                                            disabled={
                                                                                                !appointment.department
                                                                                                ||
                                                                                                !appointment.doctorId
                                                                                                ||
                                                                                                !appointment.appointmentDate
                                                                                                ||
                                                                                                !appointment.appointmentTime
                                                                                            }

                                                                                            onClick={() =>
                                                                                                updateAppointmentStatus(
                                                                                                    appointment.id,
                                                                                                    "Confirmed"
                                                                                                )
                                                                                            }

                                                                                            title={
                                                                                                !appointment.department
                                                                                                    ? "Assign department first"
                                                                                                    :
                                                                                                    !appointment.doctorId
                                                                                                        ? "Assign doctor first"
                                                                                                        :
                                                                                                        !appointment.appointmentDate
                                                                                                            ? "Set appointment date first"
                                                                                                            :
                                                                                                            !appointment.appointmentTime
                                                                                                                ? "Set appointment time first"
                                                                                                                : "Confirm appointment"
                                                                                            }

                                                                                        >

                                                                                            ✅ Confirm

                                                                                        </button>


                                                                                        <button

                                                                                            className="admin-delete-button"

                                                                                            onClick={() =>
                                                                                                updateAppointmentStatus(
                                                                                                    appointment.id,
                                                                                                    "Rejected"
                                                                                                )
                                                                                            }

                                                                                        >

                                                                                            ❌ Reject

                                                                                        </button>

                                                                                    </>

                                                                                )
                                                                            }


                                                                        </div>

                                                                    </td>


                                                                </tr>

                                                            );

                                                        }
                                                    )
                                                }

                                            </tbody>


                                        </table>


                                    </div>


                                </div>

                            )
                        }


                    </section>

                )}


                {/* =========================================
                    TRANSFER REQUEST MANAGEMENT
                ========================================= */}

                {activePage === "transfer-requests" && (

                    <section className="admin-patient-page">

                        <div className="admin-page-card">

                            <div>
                                <p className="admin-page-label">
                                    DOCTOR TRANSFER MANAGEMENT
                                </p>

                                <h2>Doctor Transfer Requests</h2>

                                <span>
                                    Review doctor requests and assign a replacement doctor.
                                </span>
                            </div>

                            <button
                                className="admin-refresh-button"
                                onClick={() => {
                                    loadAppointments();
                                    loadDoctors();
                                    loadPatients();
                                }}
                            >
                                🔄 Refresh
                            </button>

                        </div>

                        {(() => {
                            const transferRequests = appointments.filter(
                                (appointment) => appointment.transferRequested === true
                            );

                            if (loadingAppointments) {
                                return (
                                    <div className="admin-loading-box">
                                        <h3>Loading transfer requests...</h3>
                                    </div>
                                );
                            }

                            if (transferRequests.length === 0) {
                                return (
                                    <div className="admin-empty-box">
                                        <div>🔄</div>
                                        <h3>No Transfer Requests Found</h3>
                                        <p>
                                            There are currently no pending or approved transfer requests.
                                        </p>
                                    </div>
                                );
                            }

                            return (
                                <div className="admin-patient-table-card">
                                    <div className="admin-table-wrapper">
                                        <table className="admin-patient-table">
                                            <thead>
                                                <tr>
                                                    <th>Appointment ID</th>
                                                    <th>Patient</th>
                                                    <th>Current Doctor</th>
                                                    <th>Department</th>
                                                    <th>Transfer Reason</th>
                                                    <th>Request Status</th>
                                                    <th>Action</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {transferRequests.map((appointment) => {
                                                    const patient = patients.find(
                                                        (item) => item.patientId === appointment.patientId
                                                    );

                                                    const currentDoctor = doctors.find(
                                                        (item) => item.doctorId === appointment.doctorId
                                                    );

                                                    const transferStatus =
                                                        appointment.transferStatus || "Pending";

                                                    return (
                                                        <tr key={appointment.id}>
                                                            <td>
                                                                <strong>#{appointment.id}</strong>
                                                            </td>

                                                            <td>
                                                                <strong>
                                                                    {patient?.name || appointment.patientId}
                                                                </strong>
                                                                <br />
                                                                <small>{appointment.patientId}</small>
                                                            </td>

                                                            <td>
                                                                {currentDoctor
                                                                    ? `Dr. ${currentDoctor.name}`
                                                                    : appointment.doctorId || "N/A"}
                                                            </td>

                                                            <td>{appointment.department || "N/A"}</td>

                                                            <td>
                                                                <div style={{
                                                                    minWidth: "180px",
                                                                    maxWidth: "250px",
                                                                    whiteSpace: "normal"
                                                                }}>
                                                                    {appointment.transferReason || "No reason provided"}
                                                                </div>
                                                            </td>

                                                            <td>
                                                                <strong style={{
                                                                    color: transferStatus === "Approved"
                                                                        ? "#15803d"
                                                                        : "#b45309"
                                                                }}>
                                                                    {transferStatus}
                                                                </strong>
                                                            </td>

                                                            <td>
                                                                <div style={{
                                                                    display: "flex",
                                                                    flexDirection: "column",
                                                                    gap: "8px",
                                                                    minWidth: "170px"
                                                                }}>
                                                                    {transferStatus === "Pending" && (
                                                                        <>
                                                                            <button
                                                                                className="admin-save-button"
                                                                                onClick={() =>
                                                                                    handleTransferDecision(
                                                                                        appointment.id,
                                                                                        "Approved"
                                                                                    )
                                                                                }
                                                                            >
                                                                                ✅ Approve
                                                                            </button>

                                                                            <button
                                                                                className="admin-delete-button"
                                                                                onClick={() =>
                                                                                    handleTransferDecision(
                                                                                        appointment.id,
                                                                                        "Rejected"
                                                                                    )
                                                                                }
                                                                            >
                                                                                ❌ Reject
                                                                            </button>
                                                                        </>
                                                                    )}

                                                                    {transferStatus === "Approved" && (
                                                                        <>
                                                                            <select
                                                                                value={
                                                                                    selectedTransferDoctors[appointment.id] || ""
                                                                                }
                                                                                onChange={(e) =>
                                                                                    setSelectedTransferDoctors((previous) => ({
                                                                                        ...previous,
                                                                                        [appointment.id]: e.target.value
                                                                                    }))
                                                                                }
                                                                                style={{
                                                                                    padding: "8px",
                                                                                    borderRadius: "6px",
                                                                                    border: "1px solid #ccc"
                                                                                }}
                                                                            >
                                                                                <option value="">
                                                                                    Select New Doctor
                                                                                </option>

                                                                                {doctors
                                                                                    .filter(
                                                                                        (doctor) =>
                                                                                            doctor.doctorId !== appointment.doctorId
                                                                                    )
                                                                                    .map((doctor) => (
                                                                                        <option
                                                                                            key={doctor.id}
                                                                                            value={doctor.doctorId}
                                                                                        >
                                                                                            Dr. {doctor.name} ({doctor.doctorId})
                                                                                        </option>
                                                                                    ))}
                                                                            </select>

                                                                            <button
                                                                                className="admin-save-button"
                                                                                onClick={() =>
                                                                                    handleAssignTransferDoctor(appointment.id)
                                                                                }
                                                                            >
                                                                                🔄 Assign New Doctor
                                                                            </button>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            );
                        })()}

                    </section>
                )}


                {/* =========================================
                    DOCTOR MANAGEMENT
                ========================================= */}

                {activePage === "doctors" && (

                    <section className="admin-patient-page">


                        <div className="admin-page-card">


                            <div>

                                <p className="admin-page-label">
                                    DOCTOR MANAGEMENT
                                </p>


                                <h2>
                                    Hospital Doctors
                                </h2>


                                <span>
                                    Add, edit and manage MEDCARE doctors.
                                </span>

                            </div>


                            <div className="admin-table-actions">


                                <button
                                    className="admin-refresh-button"

                                    onClick={
                                        loadDoctors
                                    }
                                >

                                    🔄 Refresh

                                </button>


                                <button
                                    className="admin-save-button"

                                    onClick={
                                        openAddDoctor
                                    }
                                >

                                    ➕ Add Doctor

                                </button>


                            </div>


                        </div>


                        {
                            doctorError && (

                                <div className="admin-error-box">

                                    ⚠️{" "}
                                    {doctorError}

                                </div>

                            )
                        }


                        {
                            loadingDoctors ? (

                                <div className="admin-loading-box">

                                    <div className="admin-loading-icon">
                                        ⏳
                                    </div>


                                    <h3>
                                        Loading doctors...
                                    </h3>


                                    <p>
                                        Please wait while MEDCARE retrieves
                                        doctor records.
                                    </p>

                                </div>

                            ) : doctors.length === 0 ? (

                                <div className="admin-empty-box">

                                    <div>
                                        👨‍⚕️
                                    </div>


                                    <h3>
                                        No Doctors Found
                                    </h3>


                                    <p>
                                        Add your first doctor to the MEDCARE system.
                                    </p>


                                    <br />


                                    <button
                                        className="admin-save-button"

                                        onClick={
                                            openAddDoctor
                                        }
                                    >

                                        ➕ Add First Doctor

                                    </button>


                                </div>

                            ) : (

                                <div className="admin-patient-table-card">


                                    <div className="admin-table-wrapper">


                                        <table className="admin-patient-table">


                                            <thead>

                                                <tr>

                                                    <th>
                                                        Doctor ID
                                                    </th>

                                                    <th>
                                                        Name
                                                    </th>

                                                    <th>
                                                        Specialization
                                                    </th>

                                                    <th>
                                                        Qualification
                                                    </th>

                                                    <th>
                                                        Phone
                                                    </th>

                                                    <th>
                                                        Email
                                                    </th>

                                                    <th>
                                                        Experience
                                                    </th>

                                                    <th>
                                                        Availability
                                                    </th>

                                                    <th>
                                                        Actions
                                                    </th>

                                                </tr>

                                            </thead>


                                            <tbody>

                                                {
                                                    doctors.map(
                                                        (doctor) => (

                                                            <tr
                                                                key={
                                                                    doctor.id
                                                                }
                                                            >

                                                                <td>

                                                                    <strong className="patient-id-badge">

                                                                        {
                                                                            doctor.doctorId
                                                                        }

                                                                    </strong>

                                                                </td>


                                                                <td>

                                                                    Dr.{" "}

                                                                    {
                                                                        doctor.name
                                                                    }

                                                                </td>


                                                                <td>

                                                                    {
                                                                        doctor.specialization
                                                                        ||
                                                                        "N/A"
                                                                    }

                                                                </td>


                                                                <td>

                                                                    {
                                                                        doctor.qualification
                                                                        ||
                                                                        "N/A"
                                                                    }

                                                                </td>


                                                                <td>

                                                                    {
                                                                        doctor.phone
                                                                        ||
                                                                        "N/A"
                                                                    }

                                                                </td>


                                                                <td>

                                                                    {
                                                                        doctor.email
                                                                        ||
                                                                        "N/A"
                                                                    }

                                                                </td>


                                                                <td>

                                                                    {
                                                                        doctor.experience
                                                                        ||
                                                                        "N/A"
                                                                    }

                                                                </td>


                                                                <td>

                                                                    {
                                                                        doctor.availability
                                                                        ||
                                                                        "N/A"
                                                                    }

                                                                </td>


                                                                <td>

                                                                    <div className="admin-table-actions">


                                                                        <button
                                                                            className="admin-edit-button"

                                                                            onClick={() =>
                                                                                openEditDoctor(
                                                                                    doctor
                                                                                )
                                                                            }
                                                                        >

                                                                            ✏️ Edit

                                                                        </button>


                                                                        <button
                                                                            className="admin-delete-button"

                                                                            onClick={() =>
                                                                                handleDeleteDoctor(
                                                                                    doctor.id,
                                                                                    doctor.name
                                                                                )
                                                                            }
                                                                        >

                                                                            🗑️ Delete

                                                                        </button>


                                                                    </div>

                                                                </td>


                                                            </tr>

                                                        )
                                                    )
                                                }

                                            </tbody>


                                        </table>


                                    </div>


                                </div>

                            )
                        }


                    </section>

                )}


                {/* =========================================
                    DOCTOR ADD / EDIT MODAL
                ========================================= */}

                {showDoctorForm && (

                    <div className="admin-modal-overlay">


                        <div className="admin-edit-modal">


                            <div className="admin-modal-header">


                                <div>

                                    <p>

                                        {
                                            editingDoctor
                                                ? "EDIT DOCTOR"
                                                : "ADD DOCTOR"
                                        }

                                    </p>


                                    <h2>

                                        {
                                            editingDoctor
                                                ? editingDoctor.name
                                                : "New Doctor"
                                        }

                                    </h2>

                                </div>


                                <button
                                    type="button"

                                    className="admin-modal-close"

                                    onClick={() =>
                                        setShowDoctorForm(
                                            false
                                        )
                                    }
                                >

                                    ×

                                </button>


                            </div>


                            <form
                                className="admin-edit-form"

                                onSubmit={
                                    handleSaveDoctor
                                }
                            >


                                <div className="admin-edit-field">

                                    <label>
                                        Doctor ID *
                                    </label>


                                    <input
                                        name="doctorId"

                                        value={
                                            doctorForm.doctorId
                                        }

                                        onChange={
                                            handleDoctorChange
                                        }

                                        disabled={
                                            !!editingDoctor
                                        }

                                        placeholder="Example: D001"

                                        required

                                    />

                                </div>


                                <div className="admin-edit-field">

                                    <label>
                                        Doctor Name *
                                    </label>


                                    <input
                                        name="name"

                                        value={
                                            doctorForm.name
                                        }

                                        onChange={
                                            handleDoctorChange
                                        }

                                        placeholder="Example: Rahul Sharma"

                                        required

                                    />

                                </div>


                                <div className="admin-edit-field">

                                    <label>
                                        Specialization
                                    </label>


                                    <input
                                        name="specialization"

                                        value={
                                            doctorForm.specialization
                                        }

                                        onChange={
                                            handleDoctorChange
                                        }

                                        placeholder="Example: Cardiology"

                                    />

                                </div>


                                <div className="admin-edit-field">

                                    <label>
                                        Qualification
                                    </label>


                                    <input
                                        name="qualification"

                                        value={
                                            doctorForm.qualification
                                        }

                                        onChange={
                                            handleDoctorChange
                                        }

                                        placeholder="Example: MBBS, MD"

                                    />

                                </div>


                                <div className="admin-edit-field">

                                    <label>
                                        Phone
                                    </label>


                                    <input
                                        name="phone"

                                        value={
                                            doctorForm.phone
                                        }

                                        onChange={
                                            handleDoctorChange
                                        }

                                        placeholder="Phone number"

                                    />

                                </div>


                                <div className="admin-edit-field">

                                    <label>
                                        Email
                                    </label>


                                    <input
                                        type="email"

                                        name="email"

                                        value={
                                            doctorForm.email
                                        }

                                        onChange={
                                            handleDoctorChange
                                        }

                                        placeholder="doctor@medcare.com"

                                    />

                                </div>


                                <div className="admin-edit-field">

                                    <label>
                                        Experience
                                    </label>


                                    <input
                                        name="experience"

                                        value={
                                            doctorForm.experience
                                        }

                                        onChange={
                                            handleDoctorChange
                                        }

                                        placeholder="Example: 8 years"

                                    />

                                </div>


                                <div className="admin-edit-field">

                                    <label>
                                        Availability
                                    </label>


                                    <input
                                        name="availability"

                                        value={
                                            doctorForm.availability
                                        }

                                        onChange={
                                            handleDoctorChange
                                        }

                                        placeholder="Example: Mon-Fri, 10 AM - 4 PM"

                                    />

                                </div>


                                <div className="admin-modal-actions">


                                    <button
                                        type="button"

                                        className="admin-cancel-button"

                                        onClick={() =>
                                            setShowDoctorForm(
                                                false
                                            )
                                        }
                                    >

                                        Cancel

                                    </button>


                                    <button
                                        type="submit"

                                        className="admin-save-button"
                                    >

                                        💾{" "}

                                        {
                                            editingDoctor
                                                ? "Update Doctor"
                                                : "Save Doctor"
                                        }

                                    </button>


                                </div>


                            </form>


                        </div>


                    </div>

                )}


                {/* =========================================
                    PRESCRIPTIONS
                ========================================= */}

                {activePage === "prescriptions" && (

                    <div className="admin-placeholder">

                        <div>
                            💊
                        </div>


                        <h2>
                            Prescription Management
                        </h2>


                        <p>
                            Prescription management will be connected
                            to the MEDCARE prescription system.
                        </p>

                    </div>

                )}


                {/* =========================================
                    PHARMACY
                ========================================= */}

                {activePage === "pharmacy" && (

                    <div className="admin-placeholder">

                        <div>
                            🏪
                        </div>


                        <h2>
                            Pharmacy Management
                        </h2>


                        <p>
                            Pharmacy module will be developed next.
                        </p>

                    </div>

                )}
                                {/* =========================================
                    ADMIN APPROVAL
                ========================================= */}

                {activePage === "admin-approval" && (
                    <AdminApproval />
                )}


            </main>

        </div>
    );
}


export default AdminDashboard;