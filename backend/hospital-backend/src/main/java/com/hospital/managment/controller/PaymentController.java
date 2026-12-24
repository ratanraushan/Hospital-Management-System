package com.hospital.managment.controller;

import com.hospital.managment.service.PaymentService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    // =========================================
    // CREATE PAYMENT ORDER
    // =========================================

    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(
            @RequestParam(required = false) String patientId) {

        try {

            // Create Razorpay order
            Map<String, Object> order =
                    paymentService.createOrder(patientId);

            return ResponseEntity.ok(order);

        } catch (Exception e) {

            Map<String, String> error =
                    new HashMap<>();

            error.put(
                    "error",
                    e.getMessage() != null
                            ? e.getMessage()
                            : "Unable to create payment order"
            );

            return ResponseEntity
                    .badRequest()
                    .body(error);
        }
    }

    // =========================================
    // VERIFY PAYMENT
    // =========================================

    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(
            @RequestBody Map<String, String> request) {

        String orderId =
                request.get("razorpay_order_id");

        String paymentId =
                request.get("razorpay_payment_id");

        String signature =
                request.get("razorpay_signature");

        // =========================================
        // CHECK PAYMENT DATA
        // =========================================

        if (orderId == null ||
                paymentId == null ||
                signature == null) {

            Map<String, String> response =
                    new HashMap<>();

            response.put(
                    "status",
                    "failed"
            );

            response.put(
                    "message",
                    "Payment details are missing"
            );

            return ResponseEntity
                    .badRequest()
                    .body(response);
        }

        // =========================================
        // VERIFY RAZORPAY PAYMENT
        // =========================================

        boolean verified =
                paymentService.verifyPayment(
                        orderId,
                        paymentId,
                        signature
                );

        if (verified) {

            Map<String, String> response =
                    new HashMap<>();

            response.put(
                    "status",
                    "success"
            );

            response.put(
                    "message",
                    "Payment verified successfully"
            );

            return ResponseEntity.ok(response);
        }

        // =========================================
        // PAYMENT FAILED
        // =========================================

        Map<String, String> response =
                new HashMap<>();

        response.put(
                "status",
                "failed"
        );

        response.put(
                "message",
                "Payment verification failed"
        );

        return ResponseEntity
                .badRequest()
                .body(response);
    }
}