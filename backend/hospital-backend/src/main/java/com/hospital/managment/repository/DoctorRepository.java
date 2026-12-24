package com.hospital.managment.repository;

import com.hospital.managment.entity.Doctor;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DoctorRepository
        extends JpaRepository<Doctor, Long> {

    // Find doctor by Doctor ID
    Optional<Doctor> findByDoctorId(
            String doctorId
    );

    // Check whether Doctor ID already exists
    boolean existsByDoctorId(
            String doctorId
    );

    // Check whether Doctor email already exists
    boolean existsByEmail(
            String email
    );

    // Find doctors by specialization/department
    List<Doctor> findBySpecializationIgnoreCase(
            String specialization
    );
}