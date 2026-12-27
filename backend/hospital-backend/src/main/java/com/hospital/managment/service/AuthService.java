
package com.hospital.managment.service;

import com.hospital.managment.dto.LoginRequest;
import com.hospital.managment.dto.LoginResponse;
import com.hospital.managment.dto.RegisterRequest;
import com.hospital.managment.entity.Patient;
import com.hospital.managment.entity.User;
import com.hospital.managment.entity.PasswordResetOtp;
import com.hospital.managment.repository.PatientRepository;
import com.hospital.managment.repository.UserRepository;
import com.hospital.managment.repository.PasswordResetOtpRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;

@Service
public class AuthService {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final int LOCK_DURATION_MINUTES = 15;

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;
    private final GoogleTokenVerifier googleTokenVerifier;
    private final JwtService jwtService;
    private final PasswordResetOtpRepository passwordResetOtpRepository;
    private final EmailService emailService;
    private final AdminMfaService adminMfaService;

    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(
            UserRepository userRepository,
            PatientRepository patientRepository,
            PasswordEncoder passwordEncoder,
            GoogleTokenVerifier googleTokenVerifier,
            JwtService jwtService,
            PasswordResetOtpRepository passwordResetOtpRepository,
            EmailService emailService,
            AdminMfaService adminMfaService) {

        this.userRepository = userRepository;
        this.patientRepository = patientRepository;
        this.passwordEncoder = passwordEncoder;
        this.googleTokenVerifier = googleTokenVerifier;
        this.jwtService = jwtService;
        this.passwordResetOtpRepository = passwordResetOtpRepository;
        this.emailService = emailService;
        this.adminMfaService = adminMfaService;
    }

    // ==========================================
    // NORMAL LOGIN
    // ==========================================

    @Transactional
    public LoginResponse login(LoginRequest request) {

        String username = request.getUsername() == null
                ? "" : request.getUsername().trim();

        String role = request.getRole() == null
                ? "" : request.getRole().trim();

        User user = userRepository
                .findByUsernameAndRole(username, role)
                .orElse(null);

        if (user == null) {
            return null;
        }

        if (!"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
            return null;
        }

        if (user.getLockedUntil() != null) {

            if (user.getLockedUntil().isAfter(LocalDateTime.now())) {
                return null;
            }

            user.setLockedUntil(null);
            user.setFailedLoginAttempts(0);
            userRepository.save(user);
        }

        String storedPassword = user.getPassword();
        String enteredPassword = request.getPassword();

        if (storedPassword == null || enteredPassword == null) {
            recordFailedLogin(user);
            return null;
        }

        boolean passwordMatches;

        if (storedPassword.startsWith("$2a$")
                || storedPassword.startsWith("$2b$")
                || storedPassword.startsWith("$2y$")) {

            passwordMatches = passwordEncoder.matches(
                    enteredPassword,
                    storedPassword
            );

        } else {

            // Legacy plaintext password compatibility.
            passwordMatches = storedPassword.equals(enteredPassword);
        }

        if (!passwordMatches) {
            recordFailedLogin(user);
            return null;
        }

        // Upgrade legacy plaintext password.
        if (!storedPassword.startsWith("$2a$")
                && !storedPassword.startsWith("$2b$")
                && !storedPassword.startsWith("$2y$")) {

            user.setPassword(passwordEncoder.encode(enteredPassword));
        }

        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);

        userRepository.save(user);

        // Every Admin must complete MFA before receiving an access JWT.
        if ("Admin".equalsIgnoreCase(user.getRole())) {

            String challengeToken =
                    jwtService.generateAdminMfaChallenge(
                            user.getId(),
                            user.getUsername()
                    );

            boolean setupRequired =
                    !adminMfaService.isMfaEnabled(user.getId());

            String message = setupRequired
                    ? "Admin MFA setup is required."
                    : "Password verified. Enter your authenticator code.";

            return new LoginResponse(
                    message,
                    user.getUsername(),
                    user.getRole(),
                    true,
                    challengeToken
            );
        }

        return createLoginResponse(user);
    }

    // ==========================================
    // ADMIN MFA VERIFICATION
    // ==========================================

    @Transactional
    public LoginResponse verifyAdminMfa(
            String challengeToken,
            String verificationCode) {

        if (challengeToken == null || challengeToken.isBlank()
                || verificationCode == null
                || verificationCode.isBlank()) {

            throw new RuntimeException(
                    "MFA challenge and verification code are required."
            );
        }

        var claims = jwtService.extractAdminMfaChallenge(challengeToken);

        Long userId = claims.get("userId", Long.class);

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("Admin account not found.")
                );

        if (!"Admin".equalsIgnoreCase(user.getRole())) {
            throw new RuntimeException("Invalid Admin MFA request.");
        }

        if (!"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
            throw new RuntimeException("Admin account is not active.");
        }

        if (user.getLockedUntil() != null
                && user.getLockedUntil().isAfter(LocalDateTime.now())) {

            throw new RuntimeException(
                    "Account temporarily locked. Try again later."
            );
        }

        boolean verified = false;

        if (verificationCode.matches("\\d{6}")) {
            verified = adminMfaService.verifyTotp(
                    userId,
                    verificationCode
            );
        }

        if (!verified) {
            verified = adminMfaService.verifyRecoveryCode(
                    userId,
                    verificationCode
            );
        }

        if (!verified) {
            recordFailedLogin(user);

            throw new RuntimeException(
                    "Invalid authenticator or recovery code."
            );
        }

        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        user.setMfaEnabled(true);

        userRepository.save(user);

        return createLoginResponse(user);
    }

    // ==========================================
    // FAILED LOGIN TRACKING
    // ==========================================

    private void recordFailedLogin(User user) {

        int attempts = user.getFailedLoginAttempts() + 1;

        user.setFailedLoginAttempts(attempts);

        if (attempts >= MAX_FAILED_ATTEMPTS) {

            user.setLockedUntil(
                    LocalDateTime.now().plusMinutes(
                            LOCK_DURATION_MINUTES
                    )
            );

            user.setFailedLoginAttempts(0);
        }

        userRepository.save(user);
    }

    // ==========================================
    // PATIENT REGISTRATION
    // ==========================================

    @Transactional
    public String registerPatient(RegisterRequest request) {

        if (request.getUsername() == null
                || request.getUsername().trim().isEmpty()) {

            throw new RuntimeException("Username is required");
        }

        if (request.getPassword() == null
                || request.getPassword().trim().isEmpty()) {

            throw new RuntimeException("Password is required");
        }

        if (userRepository.existsByUsername(
                request.getUsername().trim())) {

            throw new RuntimeException("Username already exists");
        }

        // Generate a unique Patient ID.
        String patientId = generatePatientId();

        Patient patient = new Patient();

        patient.setPatientId(patientId);
        patient.setName(request.getName());
        patient.setDateOfBirth(request.getDateOfBirth());
        patient.setGender(request.getGender());
        patient.setPhone(request.getPhone());
        patient.setEmail(request.getEmail());
        patient.setAddress(request.getAddress());
        patient.setBloodGroup(request.getBloodGroup());
        patient.setEmergencyContact(request.getEmergencyContact());

        patientRepository.save(patient);

        User user = new User();

        user.setUsername(request.getUsername().trim());
        user.setPassword(
                passwordEncoder.encode(request.getPassword())
        );

        user.setRole("Patient");
        user.setPatientId(patientId);
        user.setDoctorId(null);
        user.setEmail(request.getEmail());

        userRepository.save(user);

        return patientId;
    }

    // ==========================================
    // GOOGLE LOGIN
    // ==========================================

    @Transactional
    public LoginResponse googleLogin(String idToken) {

        Jwt jwt = googleTokenVerifier.verify(idToken);

        String googleSub = jwt.getSubject();
        String email = jwt.getClaimAsString("email");
        String name = jwt.getClaimAsString("name");

        if (googleSub == null || googleSub.isBlank()) {
            throw new RuntimeException(
                    "Google account identifier is missing."
            );
        }

        if (email == null || email.isBlank()) {
            throw new RuntimeException(
                    "Google account email is missing."
            );
        }

        // GoogleTokenVerifier already checks email_verified = true.
        email = email.trim().toLowerCase();

        User user = userRepository
                .findByGoogleSub(googleSub)
                .orElse(null);

        // Case 1: Google account is already linked.
        if (user != null) {

            if (user.getEmail() == null
                    || !user.getEmail().trim().equalsIgnoreCase(email)) {

                throw new RuntimeException(
                        "Google account email does not match the registered account."
                );
            }

            if (!"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
                throw new RuntimeException("Account is not active.");
            }

            // Every Admin must complete MFA.
            if ("Admin".equalsIgnoreCase(user.getRole())) {

                String challengeToken =
                        jwtService.generateAdminMfaChallenge(
                                user.getId(),
                                user.getUsername()
                        );

                boolean setupRequired =
                        !adminMfaService.isMfaEnabled(user.getId());

                String message = setupRequired
                        ? "Admin MFA setup is required."
                        : "Google account verified. Enter your authenticator code.";

                return new LoginResponse(
                        message,
                        user.getUsername(),
                        user.getRole(),
                        true,
                        challengeToken
                );
            }

            return createLoginResponse(user);
        }

        // Case 2: Find an existing account using the verified Google email.
        user = userRepository
                .findByEmailIgnoreCase(email)
                .orElse(null);

        if (user != null) {

            if (!"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
                throw new RuntimeException("Account is not active.");
            }

            // Do not link a Google account already associated with another user.
            User linkedGoogleUser = userRepository
                    .findByGoogleSub(googleSub)
                    .orElse(null);

            if (linkedGoogleUser != null
                    && !linkedGoogleUser.getId().equals(user.getId())) {

                throw new RuntimeException(
                        "This Google account is already linked to another account."
                );
            }

            user.setGoogleSub(googleSub);
            user.setGoogleAccount(true);

            userRepository.save(user);

            // Every Admin must complete MFA.
            if ("Admin".equalsIgnoreCase(user.getRole())) {

                String challengeToken =
                        jwtService.generateAdminMfaChallenge(
                                user.getId(),
                                user.getUsername()
                        );

                boolean setupRequired =
                        !adminMfaService.isMfaEnabled(user.getId());

                String message = setupRequired
                        ? "Admin MFA setup is required."
                        : "Google account verified. Enter your authenticator code.";

                return new LoginResponse(
                        message,
                        user.getUsername(),
                        user.getRole(),
                        true,
                        challengeToken
                );
            }

            return createLoginResponse(user);
        }

        // Case 3: New Google accounts can register as Patients only.
        String patientId = generatePatientId();

        Patient patient = new Patient();

        patient.setPatientId(patientId);
        patient.setName(
                name != null && !name.isBlank()
                        ? name : email
        );
        patient.setEmail(email);

        patientRepository.save(patient);

        User newUser = new User();

        newUser.setUsername(email);
        newUser.setEmail(email);
        newUser.setPassword(null);
        newUser.setRole("Patient");
        newUser.setPatientId(patientId);
        newUser.setDoctorId(null);
        newUser.setGoogleSub(googleSub);
        newUser.setGoogleAccount(true);

        userRepository.save(newUser);

        return createLoginResponse(newUser);
    }

    // ==========================================
    // FORGOT PASSWORD - SEND OTP
    // ==========================================

    @Transactional
    public String sendPasswordResetOtp(
            String email,
            String username,
            String role) {

        String normalizedEmail = email.trim().toLowerCase();
        String normalizedUsername = username.trim();
        String normalizedRole = role.trim();

        User user = userRepository
                .findByEmailIgnoreCaseAndUsernameAndRole(
                        normalizedEmail,
                        normalizedUsername,
                        normalizedRole
                )
                .orElse(null);

        if (user == null) {
            return "If an account exists with these details, an OTP will be sent.";
        }

        // Do not send OTP to inactive accounts.
        if (!"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
            return "If an account exists with these details, an OTP will be sent.";
        }

        PasswordResetOtp existing = passwordResetOtpRepository
                .findTopByEmailIgnoreCaseAndUserIdOrderByCreatedAtDesc(
                        normalizedEmail,
                        user.getId()
                )
                .orElse(null);

        // 60-second resend cooldown.
        if (existing != null
                && existing.getLastSentAt() != null
                && existing.getLastSentAt().isAfter(
                        LocalDateTime.now().minusSeconds(60))) {

            return "If an account exists with these details, an OTP will be sent.";
        }

        // Generate secure six-digit OTP.
        String otp = String.format(
                "%06d",
                secureRandom.nextInt(1000000)
        );

        PasswordResetOtp resetOtp = new PasswordResetOtp();

        resetOtp.setUserId(user.getId());
        resetOtp.setEmail(normalizedEmail);
        resetOtp.setOtpHash(passwordEncoder.encode(otp));
        resetOtp.setExpiresAt(
                LocalDateTime.now().plusMinutes(5)
        );
        resetOtp.setCreatedAt(LocalDateTime.now());
        resetOtp.setLastSentAt(LocalDateTime.now());
        resetOtp.setAttempts(0);
        resetOtp.setVerified(false);
        resetOtp.setResetTokenHash(null);

        passwordResetOtpRepository.save(resetOtp);

        try {

            emailService.sendPasswordResetOtp(
                    normalizedEmail,
                    otp
            );

        } catch (Exception e) {

            passwordResetOtpRepository.delete(resetOtp);

            throw new RuntimeException(
                    "Unable to send OTP email. Please try again."
            );
        }

        return "If an account exists with these details, an OTP will be sent.";
    }

    // ==========================================
    // VERIFY PASSWORD RESET OTP
    // ==========================================

    @Transactional
    public String verifyPasswordResetOtp(
            String email,
            String username,
            String role,
            String otp) {

        String normalizedEmail = email.trim().toLowerCase();

        User user = userRepository
                .findByEmailIgnoreCaseAndUsernameAndRole(
                        normalizedEmail,
                        username.trim(),
                        role.trim()
                )
                .orElseThrow(() ->
                        new RuntimeException("Invalid or expired OTP.")
                );

        // Inactive accounts cannot verify password reset OTP.
        if (!"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
            throw new RuntimeException("Invalid or expired OTP.");
        }

        PasswordResetOtp resetOtp = passwordResetOtpRepository
                .findTopByEmailIgnoreCaseAndUserIdOrderByCreatedAtDesc(
                        normalizedEmail,
                        user.getId()
                )
                .orElseThrow(() ->
                        new RuntimeException("Invalid or expired OTP.")
                );

        if (resetOtp.isVerified()
                || resetOtp.getExpiresAt().isBefore(
                        LocalDateTime.now())) {

            throw new RuntimeException("Invalid or expired OTP.");
        }

        if (resetOtp.getAttempts() >= 5) {

            throw new RuntimeException(
                    "Maximum OTP attempts exceeded. Request a new OTP."
            );
        }

        if (!passwordEncoder.matches(
                otp,
                resetOtp.getOtpHash())) {

            resetOtp.setAttempts(
                    resetOtp.getAttempts() + 1
            );

            passwordResetOtpRepository.save(resetOtp);

            throw new RuntimeException("Incorrect OTP.");
        }

        // Generate secure one-time reset token.
        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);

        String resetToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        resetOtp.setVerified(true);

        resetOtp.setResetTokenHash(
                passwordEncoder.encode(resetToken)
        );

        passwordResetOtpRepository.save(resetOtp);

        return resetToken;
    }

    // ==========================================
    // RESET PASSWORD
    // ==========================================

    @Transactional
    public String resetPassword(
            String email,
            String username,
            String role,
            String resetToken,
            String newPassword) {

        String normalizedEmail = email.trim().toLowerCase();

        User user = userRepository
                .findByEmailIgnoreCaseAndUsernameAndRole(
                        normalizedEmail,
                        username.trim(),
                        role.trim()
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Invalid password reset request."
                        )
                );

        // Inactive accounts cannot reset passwords.
        if (!"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
            throw new RuntimeException(
                    "Invalid password reset request."
            );
        }

        PasswordResetOtp resetOtp = passwordResetOtpRepository
                .findTopByEmailIgnoreCaseAndUserIdOrderByCreatedAtDesc(
                        normalizedEmail,
                        user.getId()
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Invalid password reset request."
                        )
                );

        if (!resetOtp.isVerified()
                || resetOtp.getExpiresAt().isBefore(
                        LocalDateTime.now())
                || resetOtp.getResetTokenHash() == null
                || !passwordEncoder.matches(
                        resetToken,
                        resetOtp.getResetTokenHash())) {

            throw new RuntimeException(
                    "Invalid or expired reset token."
            );
        }

        if (!user.getId().equals(resetOtp.getUserId())) {

            throw new RuntimeException(
                    "Invalid password reset request."
            );
        }

        // Save new password using BCrypt.
        user.setPassword(
                passwordEncoder.encode(newPassword)
        );

        // Clear failed login counters.
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);

        userRepository.save(user);

        // Delete OTP record to prevent token reuse.
        passwordResetOtpRepository.delete(resetOtp);

        return "Password reset successfully. You can now log in.";
    }

    // ==========================================
    // GENERATE UNIQUE PATIENT ID
    // ==========================================

    private String generatePatientId() {

        long maxPatientNumber = 0;

        List<Patient> patients = patientRepository.findAll();

        for (Patient patient : patients) {

            String existingId = patient.getPatientId();

            if (existingId != null && existingId.matches("P\\d+")) {

                long number = Long.parseLong(existingId.substring(1));

                if (number > maxPatientNumber) {
                    maxPatientNumber = number;
                }
            }
        }

        return String.format("P%03d", maxPatientNumber + 1);
    }

    // ==========================================
    // CREATE LOGIN RESPONSE WITH ACCESS JWT
    // ==========================================

    private LoginResponse createLoginResponse(User user) {

        String token = jwtService.generateToken(
                user.getUsername(),
                user.getRole(),
                user.getPatientId(),
                user.getDoctorId()
        );

        return new LoginResponse(
                "Login successful",
                user.getUsername(),
                user.getRole(),
                user.getPatientId(),
                user.getDoctorId(),
                token
        );
    }
}
