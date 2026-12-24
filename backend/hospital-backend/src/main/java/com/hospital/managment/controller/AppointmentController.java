
package com.hospital.managment.controller;

import com.hospital.managment.entity.Appointment;
import com.hospital.managment.repository.AppointmentRepository;
import com.hospital.managment.service.EmailService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
@CrossOrigin(origins = "http://localhost:5173")
public class AppointmentController {

    private final AppointmentRepository appointmentRepository;
    private final EmailService emailService;

    public AppointmentController(
            AppointmentRepository appointmentRepository,
            EmailService emailService) {

        this.appointmentRepository = appointmentRepository;
        this.emailService = emailService;
    }

    // =========================================================
    // BOOK APPOINTMENT
    // =========================================================

    @PostMapping
    public ResponseEntity<?> bookAppointment(
            @RequestBody Appointment appointment) {

        try {
            if (appointment.getPatientId() == null ||
                    appointment.getPatientId().trim().isEmpty()) {

                return ResponseEntity.badRequest().body(
                        Map.of("error", "Patient ID is required")
                );
            }

            if (appointment.getReason() == null ||
                    appointment.getReason().trim().isEmpty()) {

                return ResponseEntity.badRequest().body(
                        Map.of("error", "Reason / symptoms are required")
                );
            }

            appointment.setStatus("Pending");

            Appointment savedAppointment =
                    appointmentRepository.save(appointment);

            return ResponseEntity.ok(savedAppointment);

        } catch (Exception error) {

            error.printStackTrace();

            return ResponseEntity.internalServerError().body(
                    Map.of(
                            "error", "Unable to book appointment",
                            "message", error.getMessage() != null
                                    ? error.getMessage()
                                    : "Unknown server error"
                    )
            );
        }
    }

    // =========================================================
    // GET PATIENT APPOINTMENTS
    // =========================================================

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<Appointment>> getPatientAppointments(
            @PathVariable String patientId) {

        return ResponseEntity.ok(
                appointmentRepository.findByPatientId(patientId)
        );
    }

    // =========================================================
    // GET ALL APPOINTMENTS - ADMIN
    // =========================================================

    @GetMapping
    public ResponseEntity<List<Appointment>> getAllAppointments() {

        return ResponseEntity.ok(
                appointmentRepository.findAll()
        );
    }

    // =========================================================
    // GET APPOINTMENTS FOR CURRENT AND PREVIOUS DOCTORS
    // =========================================================

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<Appointment>> getDoctorAppointments(
            @PathVariable String doctorId) {

        return ResponseEntity.ok(
                appointmentRepository.findAllForDoctor(doctorId)
        );
    }

    // =========================================================
    // UPDATE DEPARTMENT - ADMIN
    // =========================================================

    @PutMapping("/{id}/department")
    public ResponseEntity<?> updateAppointmentDepartment(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        Appointment appointment =
                appointmentRepository.findById(id).orElse(null);

        if (appointment == null) {
            return ResponseEntity.notFound().build();
        }

        String department = request.get("department");

        if (department == null || department.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Department is required")
            );
        }

        appointment.setDepartment(department.trim());
        appointment.setDoctorId(null);

        return ResponseEntity.ok(
                appointmentRepository.save(appointment)
        );
    }

    // =========================================================
    // UPDATE DOCTOR - ADMIN
    // =========================================================

    @PutMapping("/{id}/doctor")
    public ResponseEntity<?> updateAppointmentDoctor(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        Appointment appointment =
                appointmentRepository.findById(id).orElse(null);

        if (appointment == null) {
            return ResponseEntity.notFound().build();
        }

        String doctorId = request.get("doctorId");

        if (doctorId == null || doctorId.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Doctor ID is required")
            );
        }

        appointment.setDoctorId(doctorId.trim());

        return ResponseEntity.ok(
                appointmentRepository.save(appointment)
        );
    }

    // =========================================================
    // UPDATE DATE, TIME AND NOTES - ADMIN
    // =========================================================

    @PutMapping("/{id}/details")
    public ResponseEntity<?> updateAppointmentDetails(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        Appointment appointment =
                appointmentRepository.findById(id).orElse(null);

        if (appointment == null) {
            return ResponseEntity.notFound().build();
        }

        if (request.containsKey("appointmentDate")) {

            String date = request.get("appointmentDate");

            if (date != null && !date.trim().isEmpty()) {
                appointment.setAppointmentDate(date);
            }
        }

        if (request.containsKey("appointmentTime")) {

            String time = request.get("appointmentTime");

            if (time != null && !time.trim().isEmpty()) {
                appointment.setAppointmentTime(time);
            }
        }

        if (request.containsKey("notes")) {
            appointment.setNotes(request.get("notes"));
        }

        return ResponseEntity.ok(
                appointmentRepository.save(appointment)
        );
    }

    // =========================================================
    // UPDATE COMPLETE APPOINTMENT - ADMIN
    // =========================================================

    @PutMapping("/{id}")
    public ResponseEntity<?> updateAppointment(
            @PathVariable Long id,
            @RequestBody Appointment updatedAppointment) {

        Appointment appointment =
                appointmentRepository.findById(id).orElse(null);

        if (appointment == null) {
            return ResponseEntity.notFound().build();
        }

        if (updatedAppointment.getDepartment() != null &&
                !updatedAppointment.getDepartment().trim().isEmpty()) {

            appointment.setDepartment(
                    updatedAppointment.getDepartment().trim()
            );
        }

        if (updatedAppointment.getDoctorId() != null &&
                !updatedAppointment.getDoctorId().trim().isEmpty()) {

            appointment.setDoctorId(
                    updatedAppointment.getDoctorId().trim()
            );
        }

        if (updatedAppointment.getAppointmentDate() != null &&
                !updatedAppointment.getAppointmentDate().trim().isEmpty()) {

            appointment.setAppointmentDate(
                    updatedAppointment.getAppointmentDate()
            );
        }

        if (updatedAppointment.getAppointmentTime() != null &&
                !updatedAppointment.getAppointmentTime().trim().isEmpty()) {

            appointment.setAppointmentTime(
                    updatedAppointment.getAppointmentTime()
            );
        }

        if (updatedAppointment.getReason() != null) {
            appointment.setReason(updatedAppointment.getReason());
        }

        if (updatedAppointment.getNotes() != null) {
            appointment.setNotes(updatedAppointment.getNotes());
        }

        return ResponseEntity.ok(
                appointmentRepository.save(appointment)
        );
    }

    // =========================================================
    // CONFIRM / REJECT / COMPLETE APPOINTMENT
    // =========================================================

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateAppointmentStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        Appointment appointment =
                appointmentRepository.findById(id).orElse(null);

        if (appointment == null) {
            return ResponseEntity.notFound().build();
        }

        String status = request.get("status");

        if (status == null || status.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Appointment status is required")
            );
        }

        if (!status.equals("Pending")
                && !status.equals("Confirmed")
                && !status.equals("Rejected")
                && !status.equals("Cancelled")
                && !status.equals("Completed")) {

            return ResponseEntity.badRequest().body(
                    Map.of("error", "Invalid appointment status")
            );
        }

        if (status.equals("Confirmed")) {

            if (appointment.getDepartment() == null ||
                    appointment.getDepartment().trim().isEmpty()) {

                return ResponseEntity.badRequest().body(
                        Map.of(
                                "error",
                                "Department must be assigned before confirmation"
                        )
                );
            }

            if (appointment.getDoctorId() == null ||
                    appointment.getDoctorId().trim().isEmpty()) {

                return ResponseEntity.badRequest().body(
                        Map.of(
                                "error",
                                "Doctor must be assigned before confirmation"
                        )
                );
            }

            if (appointment.getAppointmentDate() == null ||
                    appointment.getAppointmentDate().trim().isEmpty()) {

                return ResponseEntity.badRequest().body(
                        Map.of(
                                "error",
                                "Appointment date is required before confirmation"
                        )
                );
            }

            if (appointment.getAppointmentTime() == null ||
                    appointment.getAppointmentTime().trim().isEmpty()) {

                return ResponseEntity.badRequest().body(
                        Map.of(
                                "error",
                                "Appointment time is required before confirmation"
                        )
                );
            }
        }

        // Check whether this is the first confirmation.
        boolean shouldSendEmail =
                status.equals("Confirmed") &&
                !"Confirmed".equals(appointment.getStatus());

        appointment.setStatus(status);

        // Save appointment first.
        Appointment savedAppointment =
                appointmentRepository.save(appointment);

        // Send confirmation email.
        if (shouldSendEmail) {

            try {

                emailService.sendAppointmentConfirmation(
                        savedAppointment.getPatientId(),
                        savedAppointment.getDoctorId(),
                        savedAppointment.getDepartment(),
                        savedAppointment.getAppointmentDate(),
                        savedAppointment.getAppointmentTime(),
                        String.valueOf(savedAppointment.getId())
                );

                System.out.println(
                        "Appointment confirmation email sent successfully."
                );

            } catch (Exception error) {

                System.err.println(
                        "Appointment confirmed, but email could not be sent."
                );

                error.printStackTrace();
            }
        }

        return ResponseEntity.ok(savedAppointment);
    }

    // =========================================================
    // DELETE APPOINTMENT
    // =========================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAppointment(
            @PathVariable Long id) {

        if (!appointmentRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        appointmentRepository.deleteById(id);

        return ResponseEntity.ok(
                "Appointment deleted successfully"
        );
    }

    // =========================================================
    // GET APPOINTMENT BY ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getAppointmentById(
            @PathVariable Long id) {

        Appointment appointment =
                appointmentRepository.findById(id).orElse(null);

        if (appointment == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(appointment);
    }

    // =========================================================
    // DOCTOR SUBMITS TRANSFER REQUEST
    // =========================================================

    @PutMapping("/{id}/transfer-request")
    public ResponseEntity<?> submitTransferRequest(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        Appointment appointment =
                appointmentRepository.findById(id).orElse(null);

        if (appointment == null) {
            return ResponseEntity.notFound().build();
        }

        String reason = request.get("transferReason");

        if (reason == null || reason.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Transfer reason is required")
            );
        }

        if (appointment.isTransferRequested()) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "A transfer request is already pending")
            );
        }

        appointment.setTransferRequested(true);
        appointment.setTransferReason(reason.trim());
        appointment.setTransferStatus("Pending");

        return ResponseEntity.ok(
                appointmentRepository.save(appointment)
        );
    }

    // =========================================================
    // ADMIN APPROVES OR REJECTS TRANSFER REQUEST
    // =========================================================

    @PutMapping("/{id}/transfer-decision")
    public ResponseEntity<?> decideTransferRequest(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        Appointment appointment =
                appointmentRepository.findById(id).orElse(null);

        if (appointment == null) {
            return ResponseEntity.notFound().build();
        }

        if (!appointment.isTransferRequested()
                || !"Pending".equals(appointment.getTransferStatus())) {

            return ResponseEntity.badRequest().body(
                    Map.of("error", "No pending transfer request found")
            );
        }

        String decision = request.get("decision");

        if (decision == null ||
                (!decision.equals("Approved") &&
                        !decision.equals("Rejected"))) {

            return ResponseEntity.badRequest().body(
                    Map.of("error", "Decision must be Approved or Rejected")
            );
        }

        appointment.setTransferStatus(decision);

        if (decision.equals("Rejected")) {
            appointment.setTransferRequested(false);
        }

        return ResponseEntity.ok(
                appointmentRepository.save(appointment)
        );
    }

    // =========================================================
    // ADMIN ASSIGNS NEW DOCTOR AFTER APPROVAL
    // =========================================================

    @PutMapping("/{id}/transfer-doctor")
    public ResponseEntity<?> assignTransferDoctor(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        Appointment appointment =
                appointmentRepository.findById(id).orElse(null);

        if (appointment == null) {
            return ResponseEntity.notFound().build();
        }

        if (!"Approved".equals(appointment.getTransferStatus())) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Transfer request must be approved first")
            );
        }

        String newDoctorId = request.get("doctorId");

        if (newDoctorId == null || newDoctorId.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "New doctor ID is required")
            );
        }

        newDoctorId = newDoctorId.trim();

        if (newDoctorId.equals(appointment.getDoctorId())) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Please select a different doctor")
            );
        }

        // Save previous doctor's ID before changing assignment.
        String oldDoctorId = appointment.getDoctorId();

        if (oldDoctorId != null && !oldDoctorId.trim().isEmpty()) {
            appointment.getPreviousDoctorIds().add(oldDoctorId);
        }

        // Assign new doctor.
        appointment.setDoctorId(newDoctorId);

        // Close transfer request.
        appointment.setTransferRequested(false);

        // Keep transferStatus as Approved for history.
        return ResponseEntity.ok(
                appointmentRepository.save(appointment)
        );
    }
}
