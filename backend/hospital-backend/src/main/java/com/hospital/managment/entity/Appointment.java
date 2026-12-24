
package com.hospital.managment.entity;

import jakarta.persistence.*;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "appointments")
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Patient ID
    @Column(name = "patient_id")
    private String patientId;

    // Department assigned by Admin
    @Column(name = "department")
    private String department;

    // Currently assigned doctor
    @Column(name = "doctor_id")
    private String doctorId;

    // Appointment date
    @Column(name = "appointment_date")
    private String appointmentDate;

    // Appointment time
    @Column(name = "appointment_time")
    private String appointmentTime;

    // Patient's symptoms or reason
    @Column(name = "reason")
    private String reason;

    // Admin or hospital notes
    @Column(name = "notes", length = 2000)
    private String notes;

    // Appointment status
    @Column(name = "status")
    private String status;

    // Transfer request flag
    @Column(name = "transfer_requested", nullable = false)
    private boolean transferRequested = false;

    // Transfer request reason
    @Column(name = "transfer_reason", length = 1000)
    private String transferReason;

    // Transfer request status: Pending, Approved, Rejected
    @Column(name = "transfer_status", length = 20)
    private String transferStatus;

    // Stores doctors previously assigned to this appointment.
    // This preserves the appointment history after reassignment.
    @ElementCollection
    @CollectionTable(
        name = "appointment_previous_doctors",
        joinColumns = @JoinColumn(name = "appointment_id")
    )
    @Column(name = "doctor_id", nullable = false)
    private Set<String> previousDoctorIds = new HashSet<>();

    // Constructor
    public Appointment() {
    }

    // ID
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    // Patient ID
    public String getPatientId() {
        return patientId;
    }

    public void setPatientId(String patientId) {
        this.patientId = patientId;
    }

    // Department
    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    // Currently assigned doctor
    public String getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(String doctorId) {
        this.doctorId = doctorId;
    }

    // Appointment date
    public String getAppointmentDate() {
        return appointmentDate;
    }

    public void setAppointmentDate(String appointmentDate) {
        this.appointmentDate = appointmentDate;
    }

    // Appointment time
    public String getAppointmentTime() {
        return appointmentTime;
    }

    public void setAppointmentTime(String appointmentTime) {
        this.appointmentTime = appointmentTime;
    }

    // Reason
    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    // Notes
    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    // Appointment status
    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    // Transfer requested
    public boolean isTransferRequested() {
        return transferRequested;
    }

    public void setTransferRequested(boolean transferRequested) {
        this.transferRequested = transferRequested;
    }

    // Transfer reason
    public String getTransferReason() {
        return transferReason;
    }

    public void setTransferReason(String transferReason) {
        this.transferReason = transferReason;
    }

    // Transfer status
    public String getTransferStatus() {
        return transferStatus;
    }

    public void setTransferStatus(String transferStatus) {
        this.transferStatus = transferStatus;
    }

    // Previously assigned doctors
    public Set<String> getPreviousDoctorIds() {
        return previousDoctorIds;
    }

    public void setPreviousDoctorIds(Set<String> previousDoctorIds) {
        this.previousDoctorIds = previousDoctorIds == null
            ? new HashSet<>()
            : new HashSet<>(previousDoctorIds);
    }
}
