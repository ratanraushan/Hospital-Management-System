package com.hospital.managment.service;

import com.hospital.managment.entity.Patient;
import com.hospital.managment.repository.PatientRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    public Patient getPatientById(Long id) {
        return patientRepository.findById(id).orElse(null);
    }

    public Patient savePatient(Patient patient) {
        return patientRepository.save(patient);
    }

    public void deletePatient(Long id) {
        patientRepository.deleteById(id);
    }
    public Patient updatePatient(Long id, Patient patientDetails) {

    Patient patient = patientRepository.findById(id).orElse(null);

    if (patient == null) {
        return null;
    }

    patient.setPatientId(patientDetails.getPatientId());
    patient.setName(patientDetails.getName());
    patient.setDateOfBirth(patientDetails.getDateOfBirth());
    patient.setGender(patientDetails.getGender());
    patient.setPhone(patientDetails.getPhone());
    patient.setEmail(patientDetails.getEmail());
    patient.setAddress(patientDetails.getAddress());
    patient.setBloodGroup(patientDetails.getBloodGroup());
    patient.setEmergencyContact(patientDetails.getEmergencyContact());

    return patientRepository.save(patient);
}
}