
package com.hospital.managment.repository;

import com.hospital.managment.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AppointmentRepository
        extends JpaRepository<Appointment, Long> {

    // Find all appointments belonging to a patient
    List<Appointment> findByPatientId(String patientId);

    // Find appointments assigned to the current doctor
    List<Appointment> findByDoctorId(String doctorId);

    // Find appointments assigned to a doctor on a particular date
    List<Appointment> findByDoctorIdAndAppointmentDate(
            String doctorId,
            String appointmentDate
    );

    // Find appointments assigned to the current doctor
    // OR previously assigned to that doctor.
    @Query("""
        SELECT DISTINCT a
        FROM Appointment a
        LEFT JOIN a.previousDoctorIds p
        WHERE a.doctorId = :doctorId
           OR p = :doctorId
    """)
    List<Appointment> findAllForDoctor(
            @Param("doctorId") String doctorId
    );
}
