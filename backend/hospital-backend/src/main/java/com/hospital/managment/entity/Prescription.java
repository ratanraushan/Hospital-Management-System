
package com.hospital.managment.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "prescriptions")
public class Prescription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Unique prescription ID
    @Column(
        name = "prescription_id",
        nullable = false,
        unique = true,
        length = 50
    )
    private String prescriptionId;

    // Appointment associated with this prescription
    @Column(name = "appointment_id", nullable = false)
    private Long appointmentId;

    // Patient who received the prescription
    @Column(name = "patient_id", nullable = false)
    private String patientId;

    // Doctor who created this prescription
    @Column(name = "doctor_id", nullable = false)
    private String doctorId;

    // Diagnosis after examination
    @Column(length = 1000)
    private String diagnosis;

    // Medicines prescribed
    @Column(length = 3000)
    private String medicines;

    // Dosage information
    @Column(length = 2000)
    private String dosage;

    // Duration of medicines
    @Column(length = 1000)
    private String duration;

    // Additional instructions
    @Column(length = 3000)
    private String instructions;

    // Date of prescription
    @Column(name = "prescription_date")
    private String prescriptionDate;

    // Default constructor
    public Prescription() {
    }

    // Getters and setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getPrescriptionId() {
        return prescriptionId;
    }

    public void setPrescriptionId(String prescriptionId) {
        this.prescriptionId = prescriptionId;
    }

    public Long getAppointmentId() {
        return appointmentId;
    }

    public void setAppointmentId(Long appointmentId) {
        this.appointmentId = appointmentId;
    }

    public String getPatientId() {
        return patientId;
    }

    public void setPatientId(String patientId) {
        this.patientId = patientId;
    }

    public String getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(String doctorId) {
        this.doctorId = doctorId;
    }

    public String getDiagnosis() {
        return diagnosis;
    }

    public void setDiagnosis(String diagnosis) {
        this.diagnosis = diagnosis;
    }

    public String getMedicines() {
        return medicines;
    }

    public void setMedicines(String medicines) {
        this.medicines = medicines;
    }

    public String getDosage() {
        return dosage;
    }

    public void setDosage(String dosage) {
        this.dosage = dosage;
    }

    public String getDuration() {
        return duration;
    }

    public void setDuration(String duration) {
        this.duration = duration;
    }

    public String getInstructions() {
        return instructions;
    }

    public void setInstructions(String instructions) {
        this.instructions = instructions;
    }

    public String getPrescriptionDate() {
        return prescriptionDate;
    }

    public void setPrescriptionDate(String prescriptionDate) {
        this.prescriptionDate = prescriptionDate;
    }
}
