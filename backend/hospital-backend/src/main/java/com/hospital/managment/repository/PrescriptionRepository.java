
package com.hospital.managment.repository;

import com.hospital.managment.entity.Prescription;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PrescriptionRepository
        extends JpaRepository<Prescription, Long> {

    // Get all prescriptions belonging to a patient
    List<Prescription> findByPatientId(String patientId);

    // Get all prescriptions created by a doctor
    List<Prescription> findByDoctorId(String doctorId);

    // Get prescriptions belonging to a patient and created by a particular doctor
    List<Prescription> findByPatientIdAndDoctorId(
            String patientId,
            String doctorId
    );

    // Get all prescriptions associated with an appointment
    List<Prescription> findByAppointmentId(Long appointmentId);

    // Check whether a doctor has already prescribed for an appointment
    boolean existsByAppointmentIdAndDoctorId(
            Long appointmentId,
            String doctorId
    );

    // Find one prescription by appointment and doctor
    Optional<Prescription> findByAppointmentIdAndDoctorId(
            Long appointmentId,
            String doctorId
    );
}
