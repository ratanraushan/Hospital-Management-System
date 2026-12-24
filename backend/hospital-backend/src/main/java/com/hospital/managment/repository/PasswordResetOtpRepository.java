
package com.hospital.managment.repository;

import com.hospital.managment.entity.PasswordResetOtp;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PasswordResetOtpRepository
        extends JpaRepository<PasswordResetOtp, Long> {

    // Existing methods retained for compatibility
    Optional<PasswordResetOtp> findTopByEmailIgnoreCaseOrderByCreatedAtDesc(
            String email
    );

    void deleteByEmailIgnoreCase(String email);

    // Account-specific OTP lookup
    Optional<PasswordResetOtp>
    findTopByEmailIgnoreCaseAndUserIdOrderByCreatedAtDesc(
            String email,
            Long userId
    );

    // Delete OTP records for only the selected account
    void deleteByEmailIgnoreCaseAndUserId(
            String email,
            Long userId
    );
}
