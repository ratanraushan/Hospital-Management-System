import { useState } from "react";
import "./BookAppointment.css";
function BookAppointment() {
    const patientId = localStorage.getItem("patientId");

    const [form, setForm] = useState({
        appointmentDate: "",
        appointmentTime: "",
        reason: ""
    });

    const [booking, setBooking] = useState(false);

    // =========================================
    // LOAD RAZORPAY CHECKOUT
    // =========================================

    const loadRazorpay = () => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                resolve(true);
                return;
            }

            const script = document.createElement("script");

            script.src =
                "https://checkout.razorpay.com/v1/checkout.js";

            script.onload = () => {
                resolve(true);
            };

            script.onerror = () => {
                resolve(false);
            };

            document.body.appendChild(script);
        });
    };

    // =========================================
    // HANDLE INPUT CHANGES
    // =========================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previousForm) => ({
            ...previousForm,
            [name]: value
        }));
    };

    // =========================================
    // CREATE PAYMENT ORDER
    // =========================================

    const createPaymentOrder = async () => {
        if (!patientId) {
            throw new Error(
                "Patient ID not found. Please login again."
            );
        }

        const url =
            `http://https://hospital-management-system-production-e9d93f53.up.railway.app/api/payment/create-order?patientId=${encodeURIComponent(
                patientId
            )}`;

        const response = await fetch(url, {
            method: "POST"
        });

        const responseText = await response.text();

        if (!response.ok) {
            throw new Error(
                responseText ||
                "Unable to create payment order."
            );
        }

        try {
            return JSON.parse(responseText);
        } catch (error) {
            throw new Error(
                "Invalid response received from payment server."
            );
        }
    };

    // =========================================
    // VERIFY PAYMENT
    // =========================================

    const verifyPayment = async (
        paymentResponse,
        createdOrderId
    ) => {
        if (!paymentResponse) {
            throw new Error(
                "Payment response was not received."
            );
        }

        const razorpayOrderId =
            paymentResponse.razorpay_order_id;

        const razorpayPaymentId =
            paymentResponse.razorpay_payment_id;

        const razorpaySignature =
            paymentResponse.razorpay_signature;

        // Check all required Razorpay values
        if (
            !razorpayOrderId ||
            !razorpayPaymentId ||
            !razorpaySignature
        ) {
            throw new Error(
                "Incomplete Razorpay payment response."
            );
        }

        // Make sure payment belongs to the order
        if (razorpayOrderId !== createdOrderId) {
            throw new Error(
                "Payment order ID does not match the created order."
            );
        }

        const response = await fetch(
            "http://https://hospital-management-system-production-e9d93f53.up.railway.app/api/payment/verify",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    razorpay_order_id:
                        razorpayOrderId,

                    razorpay_payment_id:
                        razorpayPaymentId,

                    razorpay_signature:
                        razorpaySignature
                })
            }
        );

        const responseText = await response.text();

        if (!response.ok) {
            throw new Error(
                responseText ||
                "Payment verification failed."
            );
        }

        let result;

        try {
            result = JSON.parse(responseText);
        } catch (error) {
            throw new Error(
                "Invalid payment verification response."
            );
        }

        if (result.status !== "success") {
            throw new Error(
                result.message ||
                "Payment verification failed."
            );
        }

        return result;
    };

    // =========================================
    // SAVE APPOINTMENT
    // =========================================

    const saveAppointment = async () => {
        const appointmentResponse = await fetch(
            "http://https://hospital-management-system-production-e9d93f53.up.railway.app/api/appointments",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    patientId: patientId,

                    // Patient provides preferred date/time.
                    // Admin can change them later.
                    appointmentDate:
                        form.appointmentDate,

                    appointmentTime:
                        form.appointmentTime,

                    reason: form.reason,

                    status: "Paid"
                })
            }
        );

        const responseText =
            await appointmentResponse.text();

        if (!appointmentResponse.ok) {
            throw new Error(
                "Payment verified, but appointment booking failed: " +
                responseText
            );
        }

        try {
            return JSON.parse(responseText);
        } catch (error) {
            return null;
        }
    };

    // =========================================
    // BOOK APPOINTMENT
    // =========================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        // -----------------------------------------
        // CHECK PATIENT
        // -----------------------------------------

        if (!patientId) {
            alert(
                "Patient ID not found. Please login again."
            );
            return;
        }

        // -----------------------------------------
        // VALIDATE FORM
        // -----------------------------------------

        if (
            !form.appointmentDate ||
            !form.appointmentTime ||
            !form.reason.trim()
        ) {
            alert(
                "Please select your preferred date, time and enter your reason/symptoms."
            );
            return;
        }

        setBooking(true);

        try {
            // -----------------------------------------
            // LOAD RAZORPAY
            // -----------------------------------------

            const razorpayLoaded =
                await loadRazorpay();

            if (!razorpayLoaded) {
                throw new Error(
                    "Razorpay Checkout could not be loaded."
                );
            }

            // -----------------------------------------
            // CREATE PAYMENT ORDER
            // -----------------------------------------

            const order =
                await createPaymentOrder();

            console.log(
                "Razorpay order:",
                order
            );

            // -----------------------------------------
            // CHECK ORDER
            // -----------------------------------------

            const orderId = order.id;

            if (!orderId) {
                throw new Error(
                    "Razorpay order ID was not returned by backend."
                );
            }

            if (!order.keyId) {
                throw new Error(
                    "Razorpay Key ID was not returned by backend."
                );
            }

            if (!order.amount) {
                throw new Error(
                    "Payment amount was not returned by backend."
                );
            }

            // -----------------------------------------
            // RAZORPAY OPTIONS
            // -----------------------------------------

            const options = {
                key: order.keyId,

                amount: order.amount,

                currency:
                    order.currency || "INR",

                name: "MedCare Hospital",

                description:
                    "Hospital Appointment Fee",

                order_id: orderId,

                // -------------------------------------
                // PAYMENT SUCCESS
                // -------------------------------------

                handler: async function (
                    paymentResponse
                ) {
                    try {
                        console.log(
                            "Razorpay payment response:",
                            paymentResponse
                        );

                        // ---------------------------------
                        // VERIFY PAYMENT
                        // ---------------------------------

                        await verifyPayment(
                            paymentResponse,
                            orderId
                        );

                        console.log(
                            "Payment verified successfully."
                        );

                        // ---------------------------------
                        // SAVE APPOINTMENT
                        // ---------------------------------

                        await saveAppointment();

                        // ---------------------------------
                        // SUCCESS
                        // ---------------------------------

                        alert(
                            "Payment successful! Appointment request submitted successfully."
                        );

                        // ---------------------------------
                        // CLEAR FORM
                        // ---------------------------------

                        setForm({
                            appointmentDate: "",
                            appointmentTime: "",
                            reason: ""
                        });

                    } catch (error) {
                        console.error(
                            "Payment verification/booking error:",
                            error
                        );

                        alert(
                            error.message ||
                            "Payment was completed, but appointment booking failed."
                        );
                    } finally {
                        setBooking(false);
                    }
                },

                // -----------------------------------------
                // PREFILL
                // -----------------------------------------

                prefill: {
                    name:
                        localStorage.getItem(
                            "username"
                        ) || "",

                    contact: "",

                    email: ""
                },

                // -----------------------------------------
                // RAZORPAY NOTES
                // -----------------------------------------

                notes: {
                    patientId: patientId,

                    appointmentDate:
                        form.appointmentDate
                },

                // -----------------------------------------
                // THEME
                // -----------------------------------------

                theme: {
                    color: "#0b63ce"
                },

                // -----------------------------------------
                // MODAL
                // -----------------------------------------

                modal: {
                    confirm_close: true,
                    escape: false,
                    backdropclose: false
                }
            };

            // -----------------------------------------
            // CREATE RAZORPAY INSTANCE
            // -----------------------------------------

            const razorpay =
                new window.Razorpay(options);

            // -----------------------------------------
            // PAYMENT FAILURE
            // -----------------------------------------

            razorpay.on(
                "payment.failed",
                function (response) {
                    console.error(
                        "Payment failed:",
                        response
                    );

                    alert(
                        "Payment failed. Your appointment has NOT been booked."
                    );

                    setBooking(false);
                }
            );

            // -----------------------------------------
            // OPEN CHECKOUT
            // -----------------------------------------

            razorpay.open();

        } catch (error) {
            console.error(
                "Booking/payment error:",
                error
            );

            alert(
                error.message ||
                "Unable to start payment."
            );

            setBooking(false);
        }
    };

    // =========================================
    // UI
    // =========================================

    return (
        <div className="appointment-page">

            {/* HEADER */}

            <div className="appointment-header">

                <div>
                    <div className="appointment-label">
                        APPOINTMENTS
                    </div>

                    <h1>
                        Book Appointment
                    </h1>

                    <p>
                        Submit your preferred appointment
                        date and time. The hospital
                        administrator will assign the
                        appropriate department and doctor.
                    </p>
                </div>

                <div className="appointment-avatar">
                    📅
                </div>

            </div>


            {/* APPOINTMENT CARD */}

            <div className="appointment-card">

                <div className="appointment-card-title">

                    <div className="appointment-title-icon">
                        🩺
                    </div>

                    <div>
                        <h2>
                            Appointment Details
                        </h2>

                        <p>
                            Patient ID:{" "}
                            <strong>
                                {patientId}
                            </strong>
                        </p>
                    </div>

                </div>


                {/* FORM */}

                <form
                    className="appointment-form"
                    onSubmit={handleSubmit}
                >

                    {/* PREFERRED DATE */}

                    <div className="appointment-field">

                        <label>
                            Preferred Appointment Date
                        </label>

                        <input
                            type="date"
                            name="appointmentDate"
                            value={
                                form.appointmentDate
                            }
                            onChange={handleChange}
                            min={
                                new Date()
                                    .toISOString()
                                    .split("T")[0]
                            }
                            required
                        />

                    </div>


                    {/* PREFERRED TIME */}

                    <div className="appointment-field">

                        <label>
                            Preferred Appointment Time
                        </label>

                        <input
                            type="time"
                            name="appointmentTime"
                            value={
                                form.appointmentTime
                            }
                            onChange={handleChange}
                            required
                        />

                    </div>


                    {/* REASON */}

                    <div className="appointment-field appointment-field-full">

                        <label>
                            Reason / Symptoms
                        </label>

                        <textarea
                            name="reason"
                            value={form.reason}
                            onChange={handleChange}
                            placeholder="Describe your symptoms or reason for appointment..."
                            required
                        />

                    </div>


                    {/* INFORMATION */}

                    <div className="appointment-info">

                        <strong>
                            Important:
                        </strong>

                        <span>
                            Your preferred date and time
                            are only a request. The hospital
                            administrator will assign the
                            appropriate department and doctor
                            and may change the final
                            appointment date or time.
                        </span>

                    </div>


                    {/* PAYMENT BUTTON */}

                    <div className="appointment-actions">

                        <button
                            type="submit"
                            disabled={booking}
                        >

                            {booking
                                ? "Opening Payment..."
                                : "💳 Pay & Book Appointment"
                            }

                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

export default BookAppointment;