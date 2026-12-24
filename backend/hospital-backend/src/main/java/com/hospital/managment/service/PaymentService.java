package com.hospital.managment.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;

import org.json.JSONObject;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class PaymentService {

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    /*
     * Amount is stored in paise.
     *
     * ₹5   = 500 paise
     * ₹50  = 5000 paise
     * ₹500 = 50000 paise
     */
    @Value("${hospital.appointment.fee:50000}")
    private int appointmentFee;


    // =========================================
    // CREATE RAZORPAY ORDER
    // =========================================

    public Map<String, Object> createOrder(String patientId) {

        try {

            // Check patient ID
            if (patientId == null || patientId.trim().isEmpty()) {
                throw new RuntimeException(
                        "Patient ID is required"
                );
            }

            // Check appointment fee
            if (appointmentFee < 100) {
                throw new RuntimeException(
                        "Appointment fee must be at least ₹1"
                );
            }


            // =========================================
            // CREATE RAZORPAY CLIENT
            // =========================================

            RazorpayClient razorpayClient =
                    new RazorpayClient(
                            razorpayKeyId,
                            razorpayKeySecret
                    );


            // =========================================
            // CREATE UNIQUE RECEIPT
            // =========================================

            String receipt =
                    "hospital_" +
                    UUID.randomUUID()
                            .toString()
                            .replace("-", "")
                            .substring(0, 20);


            // =========================================
            // CREATE ORDER REQUEST
            // =========================================

            JSONObject orderRequest =
                    new JSONObject();

            orderRequest.put(
                    "amount",
                    appointmentFee
            );

            orderRequest.put(
                    "currency",
                    "INR"
            );

            orderRequest.put(
                    "receipt",
                    receipt
            );


            // =========================================
            // CREATE RAZORPAY ORDER
            // =========================================

            Order order =
                    razorpayClient.orders.create(
                            orderRequest
                    );


            // =========================================
            // PREPARE RESPONSE
            // =========================================

            Map<String, Object> response =
                    new HashMap<>();

            response.put(
                    "id",
                    (Object) order.get("id")
            );

            response.put(
                    "amount",
                    (Object) order.get("amount")
            );

            response.put(
                    "currency",
                    (Object) order.get("currency")
            );

            response.put(
                    "receipt",
                    (Object) order.get("receipt")
            );

            response.put(
                    "patientId",
                    patientId
            );

            response.put(
                    "keyId",
                    razorpayKeyId
            );

            response.put(
                    "status",
                    "created"
            );


            return response;


        } catch (RazorpayException e) {

            e.printStackTrace();

            throw new RuntimeException(
                    "Unable to create Razorpay order: "
                            + e.getMessage(),
                    e
            );

        } catch (Exception e) {

            e.printStackTrace();

            throw new RuntimeException(
                    e.getMessage(),
                    e
            );
        }
    }


    // =========================================
    // VERIFY PAYMENT
    // =========================================

    public boolean verifyPayment(
            String razorpayOrderId,
            String razorpayPaymentId,
            String razorpaySignature) {

        try {

            if (razorpayOrderId == null ||
                    razorpayPaymentId == null ||
                    razorpaySignature == null) {

                return false;
            }


            // =========================================
            // PAYMENT DETAILS
            // =========================================

            JSONObject paymentDetails =
                    new JSONObject();

            paymentDetails.put(
                    "razorpay_order_id",
                    razorpayOrderId
            );

            paymentDetails.put(
                    "razorpay_payment_id",
                    razorpayPaymentId
            );

            paymentDetails.put(
                    "razorpay_signature",
                    razorpaySignature
            );


            // =========================================
            // VERIFY SIGNATURE
            // =========================================

            return Utils.verifyPaymentSignature(
                    paymentDetails,
                    razorpayKeySecret
            );


        } catch (Exception e) {

            e.printStackTrace();

            return false;
        }
    }


    // =========================================
    // GET APPOINTMENT FEE
    // =========================================

    public int getAppointmentFee() {

        return appointmentFee;
    }
}