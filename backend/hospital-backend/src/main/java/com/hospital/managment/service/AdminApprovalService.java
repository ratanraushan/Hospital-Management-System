
package com.hospital.managment.service;

import com.hospital.managment.dto.AdminApprovalResponse;
import com.hospital.managment.entity.User;
import com.hospital.managment.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminApprovalService {

    private static final String SUPER_ADMIN_EMAIL =
            "ratanraushan9@gmail.com";

    private final UserRepository userRepository;

    public AdminApprovalService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // ==========================================
    // VERIFY SUPER ADMIN
    // ==========================================

    private User verifySuperAdmin(String username) {

        if (username == null || username.isBlank()) {
            throw new RuntimeException(
                    "Authentication required."
            );
        }

        User superAdmin = userRepository
                .findByUsernameAndRole(username, "Admin")
                .orElseThrow(() ->
                        new RuntimeException(
                                "Super Admin authorization required."
                        )
                );

        if (!SUPER_ADMIN_EMAIL.equalsIgnoreCase(
                superAdmin.getEmail() == null
                        ? ""
                        : superAdmin.getEmail().trim())) {

            throw new RuntimeException(
                    "You are not authorized to perform this action."
            );
        }

        if (!"ACTIVE".equalsIgnoreCase(
                superAdmin.getAccountStatus())) {

            throw new RuntimeException(
                    "Super Admin account is not active."
            );
        }

        return superAdmin;
    }

    // ==========================================
    // GET PENDING ADMIN REQUESTS
    // ==========================================

    @Transactional(readOnly = true)
    public List<AdminApprovalResponse> getPendingAdmins(
            String requestingUsername) {

        verifySuperAdmin(requestingUsername);

        return userRepository.findAllByRoleIgnoreCase("Admin")
                .stream()
                .filter(user ->
                        "PENDING".equalsIgnoreCase(
                                user.getAccountStatus()))
                .map(this::convertToResponse)
                .toList();
    }

    // ==========================================
    // APPROVE ADMIN
    // ==========================================

    @Transactional
    public String approveAdmin(
            String requestingUsername,
            Long adminId) {

        verifySuperAdmin(requestingUsername);

        if (adminId == null) {
            throw new RuntimeException(
                    "Invalid Admin registration ID."
            );
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Admin registration request not found."
                        )
                );

        validatePendingAdmin(admin);

        admin.setAccountStatus("ACTIVE");

        // MFA remains mandatory for the newly approved Admin.
        admin.setMfaRequired(true);
        admin.setMfaEnabled(false);

        userRepository.save(admin);

        return "Admin account approved successfully.";
    }

    // ==========================================
    // REJECT ADMIN
    // ==========================================

    @Transactional
    public String rejectAdmin(
            String requestingUsername,
            Long adminId) {

        verifySuperAdmin(requestingUsername);

        if (adminId == null) {
            throw new RuntimeException(
                    "Invalid Admin registration ID."
            );
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Admin registration request not found."
                        )
                );

        validatePendingAdmin(admin);

        admin.setAccountStatus("REJECTED");

        userRepository.save(admin);

        return "Admin registration rejected successfully.";
    }

    // ==========================================
    // EDIT PENDING ADMIN REQUEST
    // ==========================================

    @Transactional
    public AdminApprovalResponse editAdmin(
            String requestingUsername,
            Long adminId,
            String name,
            String username,
            String email) {

        verifySuperAdmin(requestingUsername);

        if (adminId == null) {
            throw new RuntimeException(
                    "Invalid Admin registration ID."
            );
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Admin registration request not found."
                        )
                );

        validatePendingAdmin(admin);

        if (name == null || name.isBlank()
                || username == null || username.isBlank()
                || email == null || email.isBlank()) {

            throw new RuntimeException(
                    "Name, username and email are required."
            );
        }

        String cleanName = name.trim();
        String cleanUsername = username.trim();
        String cleanEmail = email.trim();

        if (cleanName.length() > 100) {
            throw new RuntimeException(
                    "Name cannot exceed 100 characters."
            );
        }

        // Check username uniqueness.
        if (!admin.getUsername().equals(cleanUsername)
                && userRepository.existsByUsername(cleanUsername)) {

            throw new RuntimeException(
                    "Username is already registered."
            );
        }

        // Check email uniqueness.
        if (admin.getEmail() == null
                || !admin.getEmail().equalsIgnoreCase(cleanEmail)) {

            if (userRepository.existsByEmailIgnoreCase(cleanEmail)) {
                throw new RuntimeException(
                        "Email is already registered."
                );
            }
        }

        admin.setName(cleanName);
        admin.setUsername(cleanUsername);
        admin.setEmail(cleanEmail);

        User updatedAdmin = userRepository.save(admin);

        return convertToResponse(updatedAdmin);
    }

    // ==========================================
    // VALIDATE REGISTRATION REQUEST
    // ==========================================

    private void validatePendingAdmin(User admin) {

        if (!"Admin".equalsIgnoreCase(admin.getRole())) {
            throw new RuntimeException(
                    "This account is not an Admin registration."
            );
        }

        if (SUPER_ADMIN_EMAIL.equalsIgnoreCase(
                admin.getEmail() == null
                        ? ""
                        : admin.getEmail().trim())) {

            throw new RuntimeException(
                    "The Super Admin account cannot be modified here."
            );
        }

        if (!"PENDING".equalsIgnoreCase(
                admin.getAccountStatus())) {

            throw new RuntimeException(
                    "This Admin request has already been processed."
            );
        }
    }

    // ==========================================
    // CONVERT USER TO SAFE RESPONSE
    // ==========================================

    private AdminApprovalResponse convertToResponse(User user) {

        return new AdminApprovalResponse(
                user.getId(),
                user.getName(),
                user.getUsername(),
                user.getEmail(),
                user.getAccountStatus()
        );
    }
}
