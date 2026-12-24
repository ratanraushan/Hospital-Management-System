package com.hospital.managment.controller;

import com.hospital.managment.entity.Doctor;
import com.hospital.managment.repository.DoctorRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doctors")
@CrossOrigin(origins = "http://localhost:5173")
public class DoctorController {

    private final DoctorRepository doctorRepository;

    public DoctorController(DoctorRepository doctorRepository) {
        this.doctorRepository = doctorRepository;
    }


    // =========================================
    // GET ALL DOCTORS
    // =========================================

    @GetMapping
    public ResponseEntity<List<Doctor>> getAllDoctors() {

        return ResponseEntity.ok(
                doctorRepository.findAll()
        );
    }


    // =========================================
    // ADD DOCTOR
    // =========================================

    @PostMapping
    public ResponseEntity<?> addDoctor(
            @RequestBody Doctor doctor) {

        if (doctor.getDoctorId() == null ||
                doctor.getDoctorId().trim().isEmpty()) {

            return ResponseEntity.badRequest().body(
                    "Doctor ID is required"
            );
        }

        if (doctor.getName() == null ||
                doctor.getName().trim().isEmpty()) {

            return ResponseEntity.badRequest().body(
                    "Doctor name is required"
            );
        }

        if (doctorRepository
                .findByDoctorId(doctor.getDoctorId().trim())
                .isPresent()) {

            return ResponseEntity.badRequest().body(
                    "Doctor ID already exists"
            );
        }

        doctor.setDoctorId(
                doctor.getDoctorId().trim()
        );

        Doctor savedDoctor =
                doctorRepository.save(doctor);

        return ResponseEntity.ok(savedDoctor);
    }


    // =========================================
    // UPDATE DOCTOR
    // =========================================

    @PutMapping("/{id}")
    public ResponseEntity<?> updateDoctor(
            @PathVariable Long id,
            @RequestBody Doctor doctorDetails) {

        Doctor doctor =
                doctorRepository.findById(id).orElse(null);

        if (doctor == null) {
            return ResponseEntity.notFound().build();
        }

        doctor.setDoctorId(
                doctorDetails.getDoctorId()
        );

        doctor.setName(
                doctorDetails.getName()
        );

        doctor.setSpecialization(
                doctorDetails.getSpecialization()
        );

        doctor.setQualification(
                doctorDetails.getQualification()
        );

        doctor.setPhone(
                doctorDetails.getPhone()
        );

        doctor.setEmail(
                doctorDetails.getEmail()
        );

        doctor.setExperience(
                doctorDetails.getExperience()
        );

        doctor.setAvailability(
                doctorDetails.getAvailability()
        );

        Doctor updatedDoctor =
                doctorRepository.save(doctor);

        return ResponseEntity.ok(updatedDoctor);
    }


    // =========================================
    // DELETE DOCTOR
    // =========================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDoctor(
            @PathVariable Long id) {

        if (!doctorRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        doctorRepository.deleteById(id);

        return ResponseEntity.ok(
                "Doctor deleted successfully"
        );
    }
}