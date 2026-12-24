package com.hospital.managment.repository;

import com.hospital.managment.entity.Appointment;
import com.hospital.managment.entity.Patient;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PatientRepository
        extends JpaRepository<Patient, Long> {

    // =========================================
    // GET PATIENT BY PATIENT ID
    // =========================================

    Optional<Patient> findByPatientId(String patientId);


    // =========================================
    // GET PATIENTS ASSIGNED TO A DOCTOR
    // =========================================

    @Query("""
        SELECT p
        FROM Patient p
        WHERE p.patientId IN (
            SELECT a.patientId
            FROM Appointment a
            WHERE a.doctorId = :doctorId
            AND a.status = 'Confirmed'
        )
    """)
    List<Patient> findPatientsByDoctorId(
            @Param("doctorId") String doctorId
    );
}