
package com.hospital.managment.service;

import com.hospital.managment.entity.Patient;
import com.hospital.managment.entity.Doctor;
import com.hospital.managment.repository.PatientRepository;
import com.hospital.managment.repository.DoctorRepository;

import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@Service
public class EmailService {

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final HttpClient httpClient;

    private static final String BREVO_API_URL =
            "https://api.brevo.com/v3/smtp/email";

    private static final String SENDER_EMAIL =
            "supportmedcarehopital@gmail.com";

    public EmailService(
            PatientRepository patientRepository,
            DoctorRepository doctorRepository) {

        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(20))
                .build();
    }

    private String escapeJson(String value) {
        if (value == null) {
            return "";
        }

        return value
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }

    public void sendAppointmentConfirmation(
            String patientId,
            String doctorId,
            String department,
            String appointmentDate,
            String appointmentTime,
            String appointmentId) {

        try {
            Patient patient = patientRepository.findByPatientId(patientId)
                    .orElseThrow(() ->
                            new RuntimeException(
                                    "Patient not found: " + patientId));

            Doctor doctor = doctorRepository.findByDoctorId(doctorId)
                    .orElseThrow(() ->
                            new RuntimeException(
                                    "Doctor not found: " + doctorId));

            if (patient.getEmail() == null ||
                    patient.getEmail().isBlank()) {
                throw new RuntimeException(
                        "Patient email is not available.");
            }

            String apiKey = System.getenv("BREVO_API_KEY");

            if (apiKey == null || apiKey.isBlank()) {
                throw new RuntimeException(
                        "BREVO_API_KEY environment variable is missing.");
            }

            String emailBody =
                    "Dear " + patient.getName() + ",\n\n" +
                    "Your appointment at MEDCARE Hospital has been confirmed.\n\n" +
                    "Appointment Details:\n" +
                    "Appointment ID: " + appointmentId + "\n" +
                    "Patient Name: " + patient.getName() + "\n" +
                    "Department: " + department + "\n" +
                    "Doctor: Dr. " + doctor.getName() + "\n" +
                    "Appointment Date: " + appointmentDate + "\n" +
                    "Appointment Time: " + appointmentTime + "\n\n" +
                    "Please arrive on time for your appointment.\n\n" +
                    "For assistance, contact us at:\n" +
                    SENDER_EMAIL + "\n\n" +
                    "Thank you for choosing MEDCARE Hospital.\n\n" +
                    "Regards,\n" +
                    "MEDCARE Hospital Team";

            String jsonBody =
                    "{"
                    + "\"sender\":{"
                    + "\"name\":\"MEDCARE Hospital\","
                    + "\"email\":\"" + escapeJson(SENDER_EMAIL) + "\""
                    + "},"
                    + "\"to\":[{"
                    + "\"email\":\"" + escapeJson(patient.getEmail()) + "\","
                    + "\"name\":\"" + escapeJson(patient.getName()) + "\""
                    + "}],"
                    + "\"subject\":\"MEDCARE - Appointment Confirmed\","
                    + "\"textContent\":\"" + escapeJson(emailBody) + "\""
                    + "}";

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(BREVO_API_URL))
                    .timeout(Duration.ofSeconds(30))
                    .header("accept", "application/json")
                    .header("api-key", apiKey)
                    .header("content-type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() == 201) {
                System.out.println(
                        "MEDCARE appointment confirmation email accepted by Brevo."
                );
            } else {
                throw new RuntimeException(
                        "Brevo API failed. HTTP status: "
                        + response.statusCode()
                        + ". Response: " + response.body()
                );
            }

        } catch (Exception e) {
            System.err.println(
                    "MEDCARE appointment email failed: " + e.getMessage()
            );

            throw new RuntimeException(
                    "Unable to send appointment confirmation email.", e
            );
        }
    }

    public void sendPasswordResetOtp(String recipientEmail, String otp) {

        try {
            String apiKey = System.getenv("BREVO_API_KEY");

            if (apiKey == null || apiKey.isBlank()) {
                throw new RuntimeException(
                        "BREVO_API_KEY environment variable is missing."
                );
            }

            String emailBody =
                    "Dear MEDCARE User,\n\n" +
                    "We received a request to reset your MEDCARE account password.\n\n" +
                    "Your One-Time Password (OTP) is: " + otp + "\n\n" +
                    "This OTP is valid for 5 minutes.\n" +
                    "Do not share this OTP with anyone.\n\n" +
                    "If you did not request a password reset, please ignore this email.\n\n" +
                    "Regards,\n" +
                    "MEDCARE Hospital Team";

            String jsonBody =
                    "{"
                    + "\"sender\":{"
                    + "\"name\":\"MEDCARE Hospital\","
                    + "\"email\":\"" + escapeJson(SENDER_EMAIL) + "\""
                    + "},"
                    + "\"to\":[{"
                    + "\"email\":\"" + escapeJson(recipientEmail) + "\""
                    + "}],"
                    + "\"subject\":\"MEDCARE - Password Reset OTP\","
                    + "\"textContent\":\"" + escapeJson(emailBody) + "\""
                    + "}";

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(BREVO_API_URL))
                    .timeout(Duration.ofSeconds(30))
                    .header("accept", "application/json")
                    .header("api-key", apiKey)
                    .header("content-type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() == 201) {
                System.out.println(
                        "MEDCARE password reset OTP email accepted by Brevo."
                );
            } else {
                throw new RuntimeException(
                        "Brevo OTP email failed. HTTP status: "
                        + response.statusCode()
                        + ". Response: " + response.body()
                );
            }

        } catch (Exception e) {
            System.err.println(
                    "MEDCARE OTP email failed: " + e.getMessage()
            );

            throw new RuntimeException(
                    "Unable to send password reset OTP email.", e
            );
        }
    }

}
