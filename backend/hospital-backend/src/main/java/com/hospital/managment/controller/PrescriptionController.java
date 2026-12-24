
package com.hospital.managment.controller;

import com.hospital.managment.entity.Appointment;
import com.hospital.managment.entity.Prescription;
import com.hospital.managment.repository.AppointmentRepository;
import com.hospital.managment.repository.PrescriptionRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/prescriptions")
@CrossOrigin(origins = "http://localhost:5173")
public class PrescriptionController {

    private final PrescriptionRepository prescriptionRepository;
    private final AppointmentRepository appointmentRepository;

    public PrescriptionController(
            PrescriptionRepository prescriptionRepository,
            AppointmentRepository appointmentRepository) {

        this.prescriptionRepository = prescriptionRepository;
        this.appointmentRepository = appointmentRepository;
    }

    // =========================================================
    // CREATE PRESCRIPTION
    // =========================================================

    @PostMapping
    public ResponseEntity<?> createPrescription(
            @RequestBody Prescription prescription) {

        if (prescription.getAppointmentId() == null) {
            return ResponseEntity.badRequest()
                    .body("Appointment ID is required");
        }

        Appointment appointment =
                appointmentRepository
                        .findById(prescription.getAppointmentId())
                        .orElse(null);

        if (appointment == null) {
            return ResponseEntity.badRequest()
                    .body("Appointment not found");
        }

        // Appointment must be completed.
        if (!"Completed".equalsIgnoreCase(
                appointment.getStatus())) {

            return ResponseEntity.badRequest()
                    .body("Prescription can only be created for a completed appointment");
        }

        if (appointment.getPatientId() == null ||
                appointment.getPatientId().trim().isEmpty()) {

            return ResponseEntity.badRequest()
                    .body("Patient is not assigned to this appointment");
        }

        // Get the doctor creating the prescription.
        String creatingDoctorId = prescription.getDoctorId();

        if (creatingDoctorId == null ||
                creatingDoctorId.trim().isEmpty()) {

            return ResponseEntity.badRequest()
                    .body("Doctor ID is required");
        }

        final String doctorIdForPrescription =
                creatingDoctorId.trim();

        // Check whether the doctor is currently assigned.
        boolean isCurrentDoctor =
                doctorIdForPrescription.equals(
                        appointment.getDoctorId()
                );

        // Check whether the doctor was previously assigned.
        boolean isPreviousDoctor =
                appointment.getPreviousDoctorIds()
                        .contains(doctorIdForPrescription);

        if (!isCurrentDoctor && !isPreviousDoctor) {
            return ResponseEntity.status(403)
                    .body("This doctor is not associated with this appointment");
        }

        // Check whether this doctor already created a prescription.
        boolean alreadyCreatedByDoctor =
                prescriptionRepository.existsByAppointmentIdAndDoctorId(
                        appointment.getId(),
                        doctorIdForPrescription
                );

        if (alreadyCreatedByDoctor) {
            return ResponseEntity.badRequest()
                    .body("This doctor has already created a prescription for this appointment");
        }

        // Always take the patient ID from the appointment.
        prescription.setPatientId(appointment.getPatientId());

        // Preserve the ID of the doctor who created it.
        prescription.setDoctorId(doctorIdForPrescription);

        // Generate a unique prescription ID.
        if (prescription.getPrescriptionId() == null ||
                prescription.getPrescriptionId().trim().isEmpty()) {

            prescription.setPrescriptionId(
                    "PR-" + UUID.randomUUID()
                            .toString()
                            .substring(0, 8)
                            .toUpperCase()
            );
        }

        // Set prescription date if it is missing.
        if (prescription.getPrescriptionDate() == null ||
                prescription.getPrescriptionDate().trim().isEmpty()) {

            prescription.setPrescriptionDate(
                    LocalDate.now().toString()
            );
        }

        Prescription savedPrescription =
                prescriptionRepository.save(prescription);

        return ResponseEntity.ok(savedPrescription);
    }

    // =========================================================
    // GET ALL PRESCRIPTIONS
    // =========================================================

    @GetMapping
    public ResponseEntity<List<Prescription>> getAllPrescriptions() {

        return ResponseEntity.ok(
                prescriptionRepository.findAll()
        );
    }

    // =========================================================
    // GET PRESCRIPTIONS BY PATIENT
    // =========================================================

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<Prescription>> getPatientPrescriptions(
            @PathVariable String patientId) {

        return ResponseEntity.ok(
                prescriptionRepository.findByPatientId(patientId)
        );
    }

    // =========================================================
    // GET PRESCRIPTIONS BY DOCTOR
    // =========================================================

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<Prescription>> getDoctorPrescriptions(
            @PathVariable String doctorId) {

        return ResponseEntity.ok(
                prescriptionRepository.findByDoctorId(doctorId)
        );
    }

    // =========================================================
    // GET PRESCRIPTIONS BY PATIENT AND DOCTOR
    // =========================================================

    @GetMapping("/patient/{patientId}/doctor/{doctorId}")
    public ResponseEntity<List<Prescription>>
    getPatientPrescriptionsByDoctor(
            @PathVariable String patientId,
            @PathVariable String doctorId) {

        return ResponseEntity.ok(
                prescriptionRepository.findByPatientIdAndDoctorId(
                        patientId,
                        doctorId
                )
        );
    }

    // =========================================================
    // GET PRESCRIPTION BY DATABASE ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getPrescriptionById(
            @PathVariable Long id) {

        Prescription prescription =
                prescriptionRepository.findById(id).orElse(null);

        if (prescription == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(prescription);
    }

    // =========================================================
    // GET ALL PRESCRIPTIONS FOR ONE APPOINTMENT
    // =========================================================

    @GetMapping("/appointment/{appointmentId}")
    public ResponseEntity<List<Prescription>>
    getPrescriptionsByAppointment(
            @PathVariable Long appointmentId) {

        return ResponseEntity.ok(
                prescriptionRepository.findByAppointmentId(
                        appointmentId
                )
        );
    }

    // =========================================================
    // DELETE PRESCRIPTION
    // =========================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePrescription(
            @PathVariable Long id) {

        if (!prescriptionRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        prescriptionRepository.deleteById(id);

        return ResponseEntity.ok(
                "Prescription deleted successfully"
        );
    }
}
