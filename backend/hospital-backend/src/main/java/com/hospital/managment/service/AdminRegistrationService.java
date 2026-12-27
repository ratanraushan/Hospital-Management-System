
package com.hospital.managment.service;

import com.hospital.managment.dto.AdminRegistrationRequest;
import com.hospital.managment.entity.User;
import com.hospital.managment.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminRegistrationService {

    private static final String SUPER_ADMIN_EMAIL =
            "ratanraushan9@gmail.com";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminRegistrationService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public String registerAdmin(AdminRegistrationRequest request) {

        if (request == null) {
            throw new RuntimeException("Invalid registration request.");
        }

        // Validate name
        if (request.getName() == null
                || request.getName().trim().isEmpty()) {

            throw new RuntimeException("Name is required.");
        }

        // Validate email
        if (request.getEmail() == null
                || request.getEmail().trim().isEmpty()) {

            throw new RuntimeException("Email is required.");
        }

        String email = request.getEmail().trim().toLowerCase();

        // Super Admin cannot register through this page.
        if (SUPER_ADMIN_EMAIL.equalsIgnoreCase(email)) {
            throw new RuntimeException(
                    "This email is reserved for the Super Admin account."
            );
        }

        // Validate username
        if (request.getUsername() == null
                || request.getUsername().trim().isEmpty()) {

            throw new RuntimeException("Username is required.");
        }

        String username = request.getUsername().trim();

        // Validate password
        if (request.getPassword() == null
                || request.getPassword().trim().isEmpty()) {

            throw new RuntimeException("Password is required.");
        }

        if (request.getPassword().length() < 8) {
            throw new RuntimeException(
                    "Password must contain at least 8 characters."
            );
        }

        // Confirm password
        if (request.getConfirmPassword() == null
                || !request.getPassword().equals(
                        request.getConfirmPassword())) {

            throw new RuntimeException("Passwords do not match.");
        }

        // Check duplicate username.
        if (userRepository.existsByUsername(username)) {
            throw new RuntimeException("Username already exists.");
        }

        // Check duplicate email.
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new RuntimeException(
                    "An account with this email already exists."
            );
        }

        // Create a new Admin account.
        User admin = new User();

        admin.setName(request.getName().trim());
        admin.setUsername(username);
        admin.setEmail(email);

        // Always assign Admin role on the backend.
        admin.setRole("Admin");

        // Store encrypted password.
        admin.setPassword(
                passwordEncoder.encode(request.getPassword())
        );

        // New Admin accounts must wait for Super Admin approval.
        admin.setAccountStatus("PENDING");

        // MFA is mandatory for every Admin.
        admin.setMfaRequired(true);
        admin.setMfaEnabled(false);

        // No patient or doctor identity is assigned.
        admin.setPatientId(null);
        admin.setDoctorId(null);

        // Save registration request.
        userRepository.save(admin);

        return "Admin registration submitted successfully. "
                + "Your account is pending Super Admin approval.";
    }
}
