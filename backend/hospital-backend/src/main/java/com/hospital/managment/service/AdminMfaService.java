
package com.hospital.managment.service;

import com.hospital.managment.entity.AdminMfa;
import com.hospital.managment.entity.AdminMfaRecoveryCode;
import com.hospital.managment.repository.AdminMfaRepository;
import com.hospital.managment.repository.AdminMfaRecoveryCodeRepository;

import jakarta.transaction.Transactional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Locale;

@Service
public class AdminMfaService {

    private static final String ISSUER = "MEDCARE";
    private static final int TOTP_PERIOD_SECONDS = 30;
    private static final int TOTP_DIGITS = 6;
    private static final int RECOVERY_CODE_COUNT = 10;

    private final AdminMfaRepository adminMfaRepository;
    private final AdminMfaRecoveryCodeRepository recoveryCodeRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecureRandom secureRandom = new SecureRandom();
    private final byte[] encryptionKey;

    public AdminMfaService(
            AdminMfaRepository adminMfaRepository,
            AdminMfaRecoveryCodeRepository recoveryCodeRepository,
            PasswordEncoder passwordEncoder,
            @Value("${medcare.mfa.encryption-key}") String encryptionKey) {

        this.adminMfaRepository = adminMfaRepository;
        this.recoveryCodeRepository = recoveryCodeRepository;
        this.passwordEncoder = passwordEncoder;

        this.encryptionKey = Base64.getDecoder().decode(encryptionKey);

        if (this.encryptionKey.length != 32) {
            throw new IllegalArgumentException(
                    "MEDCARE MFA encryption key must decode to exactly 32 bytes."
            );
        }
    }

    @Transactional
    public MfaSetupResult beginSetup(Long userId, String username) {

        if (userId == null || username == null || username.isBlank()) {
            throw new IllegalArgumentException("Invalid Admin account.");
        }

        AdminMfa mfa = adminMfaRepository.findByUserId(userId)
                .orElseGet(AdminMfa::new);

        if (mfa.getConfirmedAt() != null) {
            throw new IllegalStateException(
                    "Authenticator MFA is already enabled."
            );
        }

        String secret = generateBase32Secret();

        mfa.setUserId(userId);
        mfa.setSecretEncrypted(encrypt(secret));
        mfa.setConfirmedAt(null);
        mfa.setLastUsedStep(null);

        adminMfaRepository.save(mfa);

        String account = username.trim();
        String label = ISSUER + ":" + account;

        String uri = "otpauth://totp/"
                + urlEncode(label)
                + "?secret=" + secret
                + "&issuer=" + urlEncode(ISSUER)
                + "&algorithm=SHA1"
                + "&digits=" + TOTP_DIGITS
                + "&period=" + TOTP_PERIOD_SECONDS;

        return new MfaSetupResult(secret, uri);
    }

    @Transactional
    public boolean confirmSetup(Long userId, String code) {

        AdminMfa mfa = adminMfaRepository.findByUserIdForUpdate(userId)
                .orElse(null);

        if (mfa == null || mfa.getSecretEncrypted() == null) {
            return false;
        }

        if (mfa.getConfirmedAt() != null) {
            return false;
        }

        String secret = decrypt(mfa.getSecretEncrypted());
        long matchedStep = findMatchingStep(secret, code);

        if (matchedStep < 0) {
            return false;
        }

        mfa.setConfirmedAt(LocalDateTime.now());
        mfa.setLastUsedStep(matchedStep);
        adminMfaRepository.save(mfa);

        return true;
    }

    @Transactional
    public boolean verifyTotp(Long userId, String code) {

        AdminMfa mfa = adminMfaRepository.findByUserIdForUpdate(userId)
                .orElse(null);

        if (mfa == null
                || mfa.getConfirmedAt() == null
                || mfa.getSecretEncrypted() == null) {
            return false;
        }

        String secret = decrypt(mfa.getSecretEncrypted());
        long matchedStep = findMatchingStep(secret, code);

        if (matchedStep < 0) {
            return false;
        }

        Long lastUsedStep = mfa.getLastUsedStep();

        if (lastUsedStep != null && matchedStep <= lastUsedStep) {
            return false;
        }

        mfa.setLastUsedStep(matchedStep);
        adminMfaRepository.save(mfa);

        return true;
    }

    @Transactional
    public List<String> generateRecoveryCodes(Long userId) {

        AdminMfa mfa = adminMfaRepository.findByUserId(userId)
                .orElseThrow(() ->
                        new IllegalStateException("Admin MFA setup not found.")
                );

        if (mfa.getConfirmedAt() == null) {
            throw new IllegalStateException(
                    "Confirm authenticator setup before generating recovery codes."
            );
        }

        recoveryCodeRepository.deleteAllByUserId(userId);

        List<String> plainCodes = new ArrayList<>();

        for (int i = 0; i < RECOVERY_CODE_COUNT; i++) {

            String code = generateRecoveryCode();

            AdminMfaRecoveryCode recoveryCode =
                    new AdminMfaRecoveryCode();

            recoveryCode.setUserId(userId);
            recoveryCode.setCodeHash(passwordEncoder.encode(code));

            recoveryCodeRepository.save(recoveryCode);

            plainCodes.add(code);
        }

        return plainCodes;
    }

    @Transactional
    public boolean verifyRecoveryCode(Long userId, String suppliedCode) {

        if (suppliedCode == null || suppliedCode.isBlank()) {
            return false;
        }

        List<AdminMfaRecoveryCode> codes =
                recoveryCodeRepository.findUnusedByUserIdForUpdate(userId);

        for (AdminMfaRecoveryCode recoveryCode : codes) {

            if (passwordEncoder.matches(
                    suppliedCode.trim(),
                    recoveryCode.getCodeHash())) {

                recoveryCode.setUsedAt(LocalDateTime.now());
                recoveryCodeRepository.save(recoveryCode);

                return true;
            }
        }

        return false;
    }

    public boolean isMfaEnabled(Long userId) {

        return adminMfaRepository.findByUserId(userId)
                .map(mfa -> mfa.getConfirmedAt() != null)
                .orElse(false);
    }

    private String generateBase32Secret() {

        byte[] bytes = new byte[20];
        secureRandom.nextBytes(bytes);

        return base32Encode(bytes);
    }

    private String generateRecoveryCode() {

        byte[] bytes = new byte[9];
        secureRandom.nextBytes(bytes);

        String value = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes)
                .toUpperCase(Locale.ROOT);

        return value.substring(0, 12);
    }

    private long findMatchingStep(String secret, String suppliedCode) {

        if (suppliedCode == null
                || !suppliedCode.matches("\\d{" + TOTP_DIGITS + "}")) {
            return -1;
        }

        long currentStep = Instant.now().getEpochSecond()
                / TOTP_PERIOD_SECONDS;

        for (long step = currentStep - 1;
             step <= currentStep + 1;
             step++) {

            if (generateTotp(secret, step).equals(suppliedCode)) {
                return step;
            }
        }

        return -1;
    }

    private String generateTotp(String base32Secret, long step) {

        try {
            byte[] key = base32Decode(base32Secret);

            Mac mac = Mac.getInstance("HmacSHA1");
            mac.init(new SecretKeySpec(key, "HmacSHA1"));

            byte[] hash = mac.doFinal(
                    ByteBuffer.allocate(8).putLong(step).array()
            );

            int offset = hash[hash.length - 1] & 0x0F;

            int binary = ((hash[offset] & 0x7F) << 24)
                    | ((hash[offset + 1] & 0xFF) << 16)
                    | ((hash[offset + 2] & 0xFF) << 8)
                    | (hash[offset + 3] & 0xFF);

            int otp = binary % 1_000_000;

            return String.format("%06d", otp);

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Unable to generate authenticator code.", e
            );
        }
    }

    private String encrypt(String plainText) {

        try {
            byte[] iv = new byte[12];
            secureRandom.nextBytes(iv);

            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");

            cipher.init(
                    Cipher.ENCRYPT_MODE,
                    new SecretKeySpec(encryptionKey, "AES"),
                    new GCMParameterSpec(128, iv)
            );

            byte[] encrypted = cipher.doFinal(
                    plainText.getBytes(StandardCharsets.UTF_8)
            );

            ByteBuffer buffer = ByteBuffer.allocate(
                    iv.length + encrypted.length
            );

            buffer.put(iv);
            buffer.put(encrypted);

            return Base64.getEncoder().encodeToString(buffer.array());

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Unable to encrypt MFA secret.", e
            );
        }
    }

    private String decrypt(String encryptedText) {

        try {
            byte[] combined = Base64.getDecoder().decode(encryptedText);

            byte[] iv = new byte[12];
            byte[] encrypted = new byte[combined.length - 12];

            System.arraycopy(combined, 0, iv, 0, 12);
            System.arraycopy(combined, 12, encrypted, 0, encrypted.length);

            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");

            cipher.init(
                    Cipher.DECRYPT_MODE,
                    new SecretKeySpec(encryptionKey, "AES"),
                    new GCMParameterSpec(128, iv)
            );

            return new String(
                    cipher.doFinal(encrypted),
                    StandardCharsets.UTF_8
            );

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Unable to decrypt MFA secret.", e
            );
        }
    }

    private String base32Encode(byte[] data) {

        final char[] alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".toCharArray();

        StringBuilder result = new StringBuilder();
        int buffer = 0;
        int bitsLeft = 0;

        for (byte value : data) {

            buffer = (buffer << 8) | (value & 0xFF);
            bitsLeft += 8;

            while (bitsLeft >= 5) {
                result.append(alphabet[(buffer >> (bitsLeft - 5)) & 31]);
                bitsLeft -= 5;
            }
        }

        if (bitsLeft > 0) {
            result.append(alphabet[(buffer << (5 - bitsLeft)) & 31]);
        }

        return result.toString();
    }

    private byte[] base32Decode(String value) {

        String normalized = value.replace("=", "")
                .replace(" ", "")
                .toUpperCase(Locale.ROOT);

        ByteBuffer output = ByteBuffer.allocate(
                (normalized.length() * 5) / 8
        );

        int buffer = 0;
        int bitsLeft = 0;

        for (char c : normalized.toCharArray()) {

            int digit;

            if (c >= 'A' && c <= 'Z') {
                digit = c - 'A';
            } else if (c >= '2' && c <= '7') {
                digit = c - '2' + 26;
            } else {
                throw new IllegalArgumentException("Invalid Base32 secret.");
            }

            buffer = (buffer << 5) | digit;
            bitsLeft += 5;

            if (bitsLeft >= 8) {
                output.put((byte) (buffer >> (bitsLeft - 8)));
                bitsLeft -= 8;
            }
        }

        byte[] result = new byte[output.position()];
        output.flip();
        output.get(result);

        return result;
    }

    private String urlEncode(String value) {

        return java.net.URLEncoder.encode(
                value,
                StandardCharsets.UTF_8
        );
    }

    public static class MfaSetupResult {

        private final String secret;
        private final String otpauthUri;

        public MfaSetupResult(String secret, String otpauthUri) {
            this.secret = secret;
            this.otpauthUri = otpauthUri;
        }

        public String getSecret() {
            return secret;
        }

        public String getOtpauthUri() {
            return otpauthUri;
        }
    }
}
