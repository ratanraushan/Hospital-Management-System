import { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV
        ? "http://localhost:8080"
        : "https://hospital-management-system-production-e9d93f53.up.railway.app");

const ADMIN_APPROVAL_API = `${API_BASE_URL}/api/admin-approval`;

function AdminApproval() {

    const [adminRequests, setAdminRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingRequest, setEditingRequest] = useState(null);
    const [saving, setSaving] = useState(false);

    const getHeaders = () => {

        const token = localStorage.getItem("token");

        return {
            "Content-Type": "application/json",
            ...(token
                ? { Authorization: `Bearer ${token}` }
                : {})
        };
    };

    const handleResponse = async (response) => {

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {

            throw new Error(
                data.message ||
                data.error ||
                `Request failed (${response.status})`
            );
        }

        return data;
    };


    // =========================================
    // LOAD PENDING ADMIN REQUESTS
    // =========================================

    const loadAdminRequests = async () => {

        setLoading(true);
        setError("");

        try {

            const response = await fetch(
                `${ADMIN_APPROVAL_API}/pending`,
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );

            const data = await handleResponse(response);

            setAdminRequests(
                Array.isArray(data) ? data : []
            );

        } catch (err) {

            console.error(
                "Admin requests loading error:",
                err
            );

            setError(
                err.message ||
                "Unable to load Admin registration requests."
            );

        } finally {

            setLoading(false);
        }
    };


    useEffect(() => {

        loadAdminRequests();

    }, []);


    // =========================================
    // EDIT REQUEST
    // =========================================

    const openEditRequest = (request) => {

        setEditingRequest({
            ...request
        });
    };


    const handleEditChange = (e) => {

        const {
            name,
            value
        } = e.target;

        setEditingRequest((previous) => ({
            ...previous,
            [name]: value
        }));
    };


    const saveEditedRequest = async (e) => {

        e.preventDefault();

        if (!editingRequest) {
            return;
        }

        setSaving(true);
        setError("");

        try {

            const response = await fetch(
                `${ADMIN_APPROVAL_API}/${editingRequest.id}/edit`,
                {
                    method: "PUT",
                    headers: getHeaders(),
                    body: JSON.stringify({
                        name: editingRequest.name,
                        email: editingRequest.email,
                        username: editingRequest.username
                    })
                }
            );

            await handleResponse(response);

            alert(
                "Admin registration details updated successfully."
            );

            setEditingRequest(null);

            await loadAdminRequests();

        } catch (err) {

            console.error(
                "Admin request update error:",
                err
            );

            setError(
                err.message ||
                "Unable to update Admin request."
            );

        } finally {

            setSaving(false);
        }
    };


    // =========================================
    // APPROVE / REJECT REQUEST
    // =========================================

    const handleDecision = async (
        requestId,
        decision
    ) => {

        const action =
            decision === "approve"
                ? "approve"
                : "reject";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} this Admin registration request?`
        );

        if (!confirmed) {
            return;
        }

        setError("");

        try {

            const response = await fetch(
                `${ADMIN_APPROVAL_API}/${requestId}/${action}`,
                {
                    method: "PUT",
                    headers: getHeaders()
                }
            );

            await handleResponse(response);

            alert(
                decision === "approve"
                    ? "Admin account approved successfully."
                    : "Admin registration request rejected."
            );

            await loadAdminRequests();

        } catch (err) {

            console.error(
                "Admin approval action error:",
                err
            );

            setError(
                err.message ||
                `Unable to ${action} Admin request.`
            );
        }
    };


    // =========================================
    // PAGE
    // =========================================

    return (

        <section className="admin-patient-page">

            {/* PAGE HEADER */}

            <div className="admin-page-card">

                <div>

                    <p className="admin-page-label">
                        ADMIN ACCOUNT MANAGEMENT
                    </p>

                    <h2>
                        Admin Approval Requests
                    </h2>

                    <span>
                        Review and manage new Admin registration applications.
                    </span>

                </div>

                <button
                    type="button"
                    className="admin-refresh-button"
                    onClick={loadAdminRequests}
                    disabled={loading}
                >
                    🔄 Refresh
                </button>

            </div>


            {/* ERROR MESSAGE */}

            {error && (

                <div className="admin-error-box">
                    {error}
                </div>

            )}


            {/* LOADING */}

            {loading ? (

                <div className="admin-loading-box">

                    <h3>
                        Loading Admin requests...
                    </h3>

                    <p>
                        Please wait while we retrieve registration applications.
                    </p>

                </div>

            ) : adminRequests.length === 0 ? (

                /* EMPTY STATE */

                <div className="admin-empty-box">

                    <div>
                        👨‍💼
                    </div>

                    <h3>
                        No Pending Admin Requests
                    </h3>

                    <p>
                        There are currently no Admin registration applications waiting for approval.
                    </p>

                </div>

            ) : (

                /* REQUEST TABLE */

                <div className="admin-patient-table-card">

                    <div className="admin-table-wrapper">

                        <table className="admin-patient-table">

                            <thead>

                                <tr>

                                    <th>
                                        Applicant Name
                                    </th>

                                    <th>
                                        Email
                                    </th>

                                    <th>
                                        Username
                                    </th>

                                    <th>
                                        Status
                                    </th>

                                    <th>
                                        Actions
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {adminRequests.map((request) => (

                                    <tr key={request.id}>

                                        <td>
                                            <strong>
                                                {request.name || "N/A"}
                                            </strong>
                                        </td>

                                        <td>
                                            {request.email || "N/A"}
                                        </td>

                                        <td>
                                            {request.username || "N/A"}
                                        </td>

                                        <td>
                                            <span className="admin-status-badge">
                                                {request.accountStatus || "PENDING"}
                                            </span>
                                        </td>

                                        <td>

                                            <div className="admin-table-actions">

                                                <button
                                                    type="button"
                                                    className="admin-edit-button"
                                                    onClick={() =>
                                                        openEditRequest(request)
                                                    }
                                                >
                                                    ✏️ Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    className="admin-save-button"
                                                    onClick={() =>
                                                        handleDecision(
                                                            request.id,
                                                            "approve"
                                                        )
                                                    }
                                                >
                                                    ✅ Approve
                                                </button>

                                                <button
                                                    type="button"
                                                    className="admin-delete-button"
                                                    onClick={() =>
                                                        handleDecision(
                                                            request.id,
                                                            "reject"
                                                        )
                                                    }
                                                >
                                                    ❌ Reject
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                </div>

            )}


            {/* =========================================
                EDIT ADMIN REQUEST MODAL
            ========================================= */}

            {editingRequest && (

                <div className="admin-modal-overlay">

                    <div className="admin-edit-modal">

                        <div className="admin-modal-header">

                            <div>

                                <p>
                                    EDIT ADMIN APPLICATION
                                </p>

                                <h2>
                                    {editingRequest.name}
                                </h2>

                            </div>

                            <button
                                type="button"
                                className="admin-modal-close"
                                onClick={() =>
                                    setEditingRequest(null)
                                }
                            >
                                ×
                            </button>

                        </div>


                        <form
                            className="admin-edit-form"
                            onSubmit={saveEditedRequest}
                        >

                            <div className="admin-edit-field">

                                <label>
                                    Applicant Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={editingRequest.name || ""}
                                    onChange={handleEditChange}
                                    required
                                />

                            </div>


                            <div className="admin-edit-field">

                                <label>
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    value={editingRequest.email || ""}
                                    onChange={handleEditChange}
                                    required
                                />

                            </div>


                            <div className="admin-edit-field">

                                <label>
                                    Username
                                </label>

                                <input
                                    type="text"
                                    name="username"
                                    value={editingRequest.username || ""}
                                    onChange={handleEditChange}
                                    required
                                />

                            </div>


                            <div className="admin-modal-actions">

                                <button
                                    type="button"
                                    className="admin-cancel-button"
                                    onClick={() =>
                                        setEditingRequest(null)
                                    }
                                    disabled={saving}
                                >
                                    Cancel
                                </button>


                                <button
                                    type="submit"
                                    className="admin-save-button"
                                    disabled={saving}
                                >
                                    💾 {saving ? "Saving..." : "Save Changes"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </section>

    );
}

export default AdminApproval;