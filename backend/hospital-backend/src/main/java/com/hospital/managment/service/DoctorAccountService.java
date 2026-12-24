
package com.hospital.managment.service;

import com.hospital.managment.dto.DoctorAccountRequest;
import com.hospital.managment.entity.Doctor;
import com.hospital.managment.entity.User;
import com.hospital.managment.repository.DoctorRepository;
import com.hospital.managment.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

@Service
public class DoctorAccountService {

    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DoctorAccountService(
            DoctorRepository doctorRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.doctorRepository = doctorRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public void createDoctorAccount(
            DoctorAccountRequest request) {

        if (request.getDoctorId() == null ||
                request.getDoctorId().trim().isEmpty()) {

            throw new RuntimeException("Doctor ID is required");
        }

        if (request.getEmail() == null ||
                request.getEmail().trim().isEmpty()) {

            throw new RuntimeException("Email is required");
        }

        if (request.getUsername() == null ||
                request.getUsername().trim().isEmpty()) {

            throw new RuntimeException("Username is required");
        }

        if (request.getPassword() == null ||
                request.getPassword().isEmpty()) {

            throw new RuntimeException("Password is required");
        }

        if (!request.getPassword().equals(
                request.getConfirmPassword())) {

            throw new RuntimeException("Passwords do not match");
        }

        // Find doctor using existing Doctor ID
        Doctor doctor = doctorRepository
                .findByDoctorId(request.getDoctorId().trim())
                .orElse(null);

        if (doctor == null) {
            throw new RuntimeException("Doctor ID not found");
        }

        // Verify registered email
        if (doctor.getEmail() == null ||
                !doctor.getEmail().equalsIgnoreCase(
                        request.getEmail().trim())) {

            throw new RuntimeException(
                    "Email does not match doctor record"
            );
        }

        // Check existing doctor account
        if (userRepository.findByDoctorId(
                doctor.getDoctorId()).isPresent()) {

            throw new RuntimeException(
                    "Doctor account already exists"
            );
        }

        // Check username
        if (userRepository.existsByUsername(
                request.getUsername().trim())) {

            throw new RuntimeException(
                    "Username already exists"
            );
        }

        // Create doctor user account
        User user = new User();

        user.setUsername(request.getUsername().trim());

        // Encrypt password
        user.setPassword(
                passwordEncoder.encode(request.getPassword())
        );

        user.setRole("Doctor");
        user.setPatientId(null);
        user.setDoctorId(doctor.getDoctorId());
user.setEmail(doctor.getEmail());
        userRepository.save(user);
    }
}
