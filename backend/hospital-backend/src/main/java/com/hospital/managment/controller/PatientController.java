
package com.hospital.managment.controller;

import com.hospital.managment.entity.Patient;
import com.hospital.managment.repository.PatientRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patients")
@CrossOrigin(origins = "http://localhost:5173")
public class PatientController {

    private final PatientRepository patientRepository;

    public PatientController(
            PatientRepository patientRepository) {

        this.patientRepository = patientRepository;
    }

    // =========================================================
    // GET ALL PATIENTS
    // Used by ADMIN
    // =========================================================

    @GetMapping
    public ResponseEntity<List<Patient>> getAllPatients() {

        return ResponseEntity.ok(
                patientRepository.findAll()
        );
    }

    // =========================================================
    // GET PATIENT BY DATABASE ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<Patient> getPatientById(
            @PathVariable Long id) {

        return patientRepository
                .findById(id)
                .map(ResponseEntity::ok)
                .orElse(
                        ResponseEntity.notFound().build()
                );
    }

    // =========================================================
    // GET PATIENT BY PATIENT ID
    // Example: /api/patients/patient/P001
    // =========================================================

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<Patient> getPatientByPatientId(
            @PathVariable String patientId) {

        return patientRepository
                .findByPatientId(patientId)
                .map(ResponseEntity::ok)
                .orElse(
                        ResponseEntity.notFound().build()
                );
    }

    // =========================================================
    // GET PATIENTS ASSIGNED TO A DOCTOR
    // Example: /api/patients/doctor/D001
    // =========================================================

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<Patient>> getDoctorPatients(
            @PathVariable String doctorId) {

        List<Patient> patients =
                patientRepository.findPatientsByDoctorId(
                        doctorId
                );

        return ResponseEntity.ok(patients);
    }

    // =========================================================
    // ADD PATIENT
    // =========================================================

    @PostMapping
    public ResponseEntity<Patient> addPatient(
            @RequestBody Patient patient) {

        Patient savedPatient =
                patientRepository.save(patient);

        return ResponseEntity.ok(savedPatient);
    }

    // =========================================================
    // UPDATE PATIENT PROFILE
    // Used by PATIENT
    // =========================================================

    @PutMapping("/patient/{patientId}")
    public ResponseEntity<Patient> updatePatientProfile(
            @PathVariable String patientId,
            @RequestBody Patient updatedPatient) {

        return patientRepository
                .findByPatientId(patientId)
                .map(patient -> {

                    // Update contact information

                    patient.setPhone(
                            updatedPatient.getPhone()
                    );

                    patient.setEmail(
                            updatedPatient.getEmail()
                    );

                    patient.setEmergencyContact(
                            updatedPatient.getEmergencyContact()
                    );

                    patient.setAddress(
                            updatedPatient.getAddress()
                    );

                    // Update personal information

                    patient.setDateOfBirth(
                            updatedPatient.getDateOfBirth()
                    );

                    patient.setGender(
                            updatedPatient.getGender()
                    );

                    patient.setBloodGroup(
                            updatedPatient.getBloodGroup()
                    );

                    Patient savedPatient =
                            patientRepository.save(patient);

                    return ResponseEntity.ok(savedPatient);

                })
                .orElse(
                        ResponseEntity.notFound().build()
                );
    }

    // =========================================================
    // UPDATE COMPLETE PATIENT
    // Used by ADMIN
    // =========================================================

    @PutMapping("/{id}")
    public ResponseEntity<Patient> updatePatient(
            @PathVariable Long id,
            @RequestBody Patient updatedPatient) {

        return patientRepository
                .findById(id)
                .map(patient -> {

                    patient.setPatientId(
                            updatedPatient.getPatientId()
                    );

                    patient.setName(
                            updatedPatient.getName()
                    );

                    patient.setDateOfBirth(
                            updatedPatient.getDateOfBirth()
                    );

                    patient.setGender(
                            updatedPatient.getGender()
                    );

                    patient.setPhone(
                            updatedPatient.getPhone()
                    );

                    patient.setEmail(
                            updatedPatient.getEmail()
                    );

                    patient.setAddress(
                            updatedPatient.getAddress()
                    );

                    patient.setBloodGroup(
                            updatedPatient.getBloodGroup()
                    );

                    patient.setEmergencyContact(
                            updatedPatient.getEmergencyContact()
                    );

                    Patient savedPatient =
                            patientRepository.save(patient);

                    return ResponseEntity.ok(savedPatient);

                })
                .orElse(
                        ResponseEntity.notFound().build()
                );
    }

    // =========================================================
    // DELETE PATIENT
    // =========================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePatient(
            @PathVariable Long id) {

        if (!patientRepository.existsById(id)) {

            return ResponseEntity.notFound().build();
        }

        patientRepository.deleteById(id);

        return ResponseEntity.ok(
                "Patient deleted successfully"
        );
    }
}
