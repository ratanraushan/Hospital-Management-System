
package com.hospital.managment.controller;

import com.hospital.managment.dto.LoginRequest;
import com.hospital.managment.dto.LoginResponse;
import com.hospital.managment.dto.RegisterRequest;
import com.hospital.managment.dto.ForgotPasswordRequest;
import com.hospital.managment.dto.VerifyOtpRequest;
import com.hospital.managment.dto.ResetPasswordRequest;
import com.hospital.managment.dto.AdminRegistrationRequest;

import com.hospital.managment.entity.User;
import com.hospital.managment.repository.UserRepository;

import com.hospital.managment.service.AuthService;
import com.hospital.managment.service.AdminMfaService;
import com.hospital.managment.service.AdminRegistrationService;
import com.hospital.managment.service.JwtService;

import io.jsonwebtoken.Claims;

import jakarta.validation.Valid;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "https://athletic-simplicity-production-2c87fa60.up.railway.app",
        "https://hospital-management-system-phi-kohl.vercel.app"
})
public class AuthController {

    private static final Logger logger =
            LoggerFactory.getLogger(AuthController.class);

    private final AuthService authService;
    private final AdminMfaService adminMfaService;
    private final AdminRegistrationService adminRegistrationService;
    private final JwtService jwtService;
    private final UserRepository userRepository;

    public AuthController(
            AuthService authService,
            AdminMfaService adminMfaService,
            AdminRegistrationService adminRegistrationService,
            JwtService jwtService,
            UserRepository userRepository) {

        this.authService = authService;
        this.adminMfaService = adminMfaService;
        this.adminRegistrationService = adminRegistrationService;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    // ==========================================
    // NORMAL LOGIN
    // ==========================================

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request) {

        try {
            LoginResponse response = authService.login(request);

            if (response != null) {
                return ResponseEntity.ok(response);
            }

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message",
                            "Invalid username, password or inactive account."
                    ));

        } catch (Exception e) {
            logger.error("Normal login failed:", e);

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Login failed."));
        }
    }

    // ==========================================
    // ADMIN REGISTRATION
    // ==========================================

    @PostMapping("/admin/register")
    public ResponseEntity<?> registerAdmin(
            @Valid @RequestBody AdminRegistrationRequest request) {

        try {
            String message =
                    adminRegistrationService.registerAdmin(request);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(Map.of(
                            "message", message,
                            "status", "PENDING"
                    ));

        } catch (IllegalArgumentException e) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of("message", e.getMessage()));

        } catch (RuntimeException e) {
            logger.error("Admin registration failed:", e);

            return ResponseEntity
                    .badRequest()
                    .body(Map.of("message", e.getMessage()));

        } catch (Exception e) {
            logger.error("Unexpected Admin registration error:", e);

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "message",
                            "Unable to process Admin registration."
                    ));
        }
    }

    // ==========================================
    // ADMIN MFA SETUP
    // ==========================================

    @PostMapping("/admin/mfa/setup")
    public ResponseEntity<?> setupAdminMfa(
            @RequestBody Map<String, String> request) {

        try {
            String challengeToken = request.get("challengeToken");
            User admin = getAdminFromChallenge(challengeToken);

            if (adminMfaService.isMfaEnabled(admin.getId())) {
                return ResponseEntity.badRequest().body(
                        Map.of("message", "Admin MFA is already enabled.")
                );
            }

            AdminMfaService.MfaSetupResult setup =
                    adminMfaService.beginSetup(
                            admin.getId(),
                            admin.getUsername()
                    );

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Authenticator setup generated.");
            response.put("secret", setup.getSecret());
            response.put("otpauthUri", setup.getOtpauthUri());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Admin MFA setup failed:", e);

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            "Unable to start Admin MFA setup."
                    ));
        }
    }

    // ==========================================
    // CONFIRM ADMIN MFA SETUP
    // ==========================================

    @PostMapping("/admin/mfa/confirm")
    public ResponseEntity<?> confirmAdminMfa(
            @RequestBody Map<String, String> request) {

        try {
            if (request == null) {
                return ResponseEntity.badRequest().body(
                        Map.of("message", "Invalid MFA request.")
                );
            }

            String challengeToken = request.get("challengeToken");
            String code = request.get("code");

            if (code == null || !code.matches("\\d{6}")) {
                return ResponseEntity.badRequest().body(
                        Map.of(
                                "message",
                                "Enter a valid six-digit authenticator code."
                        )
                );
            }

            User admin = getAdminFromChallenge(challengeToken);

            boolean confirmed = adminMfaService.confirmSetup(
                    admin.getId(),
                    code
            );

            if (!confirmed) {
                logger.warn(
                        "Admin MFA confirmation rejected for user ID {}.",
                        admin.getId()
                );

                return ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of(
                                "message",
                                "Invalid authenticator code. Check your phone time and try again."
                        ));
            }

            admin.setMfaEnabled(true);
            userRepository.save(admin);

            List<String> recoveryCodes =
                    adminMfaService.generateRecoveryCodes(admin.getId());

            Map<String, Object> response = new HashMap<>();
            response.put(
                    "message",
                    "Admin authenticator MFA enabled successfully."
            );
            response.put("recoveryCodes", recoveryCodes);

            logger.info(
                    "Admin MFA setup confirmed successfully for user ID {}.",
                    admin.getId()
            );

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error(
                    "Admin MFA confirmation failed: {}",
                    e.getMessage(),
                    e
            );

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            "Unable to confirm Admin MFA setup. Check the backend terminal for details."
                    ));
        }
    }

    // ==========================================
    // VERIFY ADMIN MFA DURING LOGIN
    // ==========================================

    @PostMapping("/admin/mfa/verify")
    public ResponseEntity<?> verifyAdminMfa(
            @RequestBody Map<String, String> request) {

        try {
            String challengeToken = request.get("challengeToken");
            String code = request.get("code");

            LoginResponse response =
                    authService.verifyAdminMfa(challengeToken, code);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Admin MFA verification failed:", e);

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message",
                            "MFA verification failed. Check your code and try again."
                    ));
        }
    }

    // ==========================================
    // VALIDATE ADMIN MFA CHALLENGE
    // ==========================================

    private User getAdminFromChallenge(String challengeToken) {

        if (challengeToken == null || challengeToken.isBlank()) {
            throw new IllegalArgumentException(
                    "MFA challenge token is required."
            );
        }

        Claims claims =
                jwtService.extractAdminMfaChallenge(challengeToken);

        Long userId = claims.get("userId", Long.class);

        if (userId == null) {
            throw new IllegalArgumentException(
                    "Invalid Admin MFA challenge."
            );
        }

        User admin = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Admin account not found."
                        )
                );

        if (!"Admin".equalsIgnoreCase(admin.getRole())
                || !"ACTIVE".equalsIgnoreCase(admin.getAccountStatus())) {

            throw new IllegalArgumentException(
                    "Invalid Admin MFA account."
            );
        }

        return admin;
    }

    // ==========================================
    // PATIENT REGISTRATION
    // ==========================================

    @PostMapping("/register")
    public ResponseEntity<?> registerPatient(
            @RequestBody RegisterRequest request) {

        try {
            String patientId = authService.registerPatient(request);

            Map<String, Object> response = new HashMap<>();
            response.put(
                    "message",
                    "Patient registration successful"
            );
            response.put("patientId", patientId);
            response.put("role", "Patient");

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            logger.error("Patient registration failed:", e);

            return ResponseEntity
                    .badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ==========================================
    // GOOGLE LOGIN
    // ==========================================

    @PostMapping("/google")
    public ResponseEntity<?> googleLogin(
            @RequestBody Map<String, String> request) {

        try {
            String idToken = request.get("idToken");

            if (idToken == null || idToken.isBlank()) {
                return ResponseEntity
                        .badRequest()
                        .body(Map.of(
                                "message",
                                "Google ID token is required"
                        ));
            }

            LoginResponse response = authService.googleLogin(idToken);
            return ResponseEntity.ok(response);

        } catch (JwtException e) {
            logger.error("Google ID token verification failed:", e);

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message",
                            "Google authentication failed. Please sign in again."
                    ));

        } catch (RuntimeException e) {
            logger.error("Google login failed:", e);

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            "Unable to complete Google login"
                    ));

        } catch (Exception e) {
            logger.error("Unexpected Google login error:", e);

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "message",
                            "An unexpected error occurred during Google login"
                    ));
        }
    }

    // ==========================================
    // FORGOT PASSWORD - SEND OTP
    // ==========================================

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        try {
            String message = authService.sendPasswordResetOtp(
                    request.getEmail(),
                    request.getUsername(),
                    request.getRole()
            );

            return ResponseEntity.ok(Map.of("message", message));

        } catch (Exception e) {
            logger.error("Forgot password request failed:", e);

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "message",
                            "Unable to process your request. Please try again later."
                    ));
        }
    }

    // ==========================================
    // VERIFY PASSWORD RESET OTP
    // ==========================================

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(
            @Valid @RequestBody VerifyOtpRequest request) {

        try {
            String resetToken = authService.verifyPasswordResetOtp(
                    request.getEmail(),
                    request.getUsername(),
                    request.getRole(),
                    request.getOtp()
            );

            Map<String, String> response = new HashMap<>();
            response.put("message", "OTP verified successfully");
            response.put("resetToken", resetToken);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            logger.error("OTP verification failed:", e);

            return ResponseEntity
                    .badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ==========================================
    // RESET PASSWORD
    // ==========================================

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {

        try {
            String message = authService.resetPassword(
                    request.getEmail(),
                    request.getUsername(),
                    request.getRole(),
                    request.getResetToken(),
                    request.getNewPassword()
            );

            return ResponseEntity.ok(Map.of("message", message));

        } catch (RuntimeException e) {
            logger.error("Password reset failed:", e);

            return ResponseEntity
                    .badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ==========================================
    // RESEND OTP
    // ==========================================

    @PostMapping("/resend-otp")
    public ResponseEntity<?> resendOtp(
            @Valid @RequestBody ForgotPasswordRequest request) {

        try {
            String message = authService.sendPasswordResetOtp(
                    request.getEmail(),
                    request.getUsername(),
                    request.getRole()
            );

            return ResponseEntity.ok(Map.of("message", message));

        } catch (Exception e) {
            logger.error("Resend OTP failed:", e);

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "message",
                            "Unable to resend OTP. Please try again later."
                    ));
        }
    }
}
