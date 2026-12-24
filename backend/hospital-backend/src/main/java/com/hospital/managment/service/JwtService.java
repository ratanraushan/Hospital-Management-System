
package com.hospital.managment.service;

import java.time.Instant;
import java.util.Base64;
import java.util.Date;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;

@Service
public class JwtService {

    private final SecretKey secretKey;
    private final long expiration;

    public JwtService(
            @Value("${medcare.jwt.secret}") String secret,
            @Value("${medcare.jwt.expiration}") long expiration) {

        byte[] keyBytes = Base64.getDecoder().decode(secret);

        this.secretKey = Keys.hmacShaKeyFor(keyBytes);
        this.expiration = expiration;
    }

    // Normal access token
    public String generateToken(
            String username,
            String role,
            String patientId,
            String doctorId) {

        Instant now = Instant.now();

        return Jwts.builder()
                .subject(username)
                .claim("role", role)
                .claim("patientId", patientId)
                .claim("doctorId", doctorId)
                .claim("tokenType", "ACCESS")
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusMillis(expiration)))
                .signWith(secretKey)
                .compact();
    }

    // Short-lived token used only during Admin MFA verification
    public String generateAdminMfaChallenge(
            Long userId,
            String username) {

        Instant now = Instant.now();

        return Jwts.builder()
                .subject(username)
                .claim("userId", userId)
                .claim("role", "Admin")
                .claim("tokenType", "ADMIN_MFA_CHALLENGE")
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusSeconds(300)))
                .signWith(secretKey)
                .compact();
    }

    // Verify that the supplied token is specifically an Admin MFA challenge
    public Claims extractAdminMfaChallenge(String token) {

        Claims claims = extractClaims(token);

        if (!"ADMIN_MFA_CHALLENGE".equals(
                claims.get("tokenType", String.class))) {

            throw new IllegalArgumentException(
                    "Invalid MFA challenge token.");
        }

        if (!"Admin".equals(
                claims.get("role", String.class))) {

            throw new IllegalArgumentException(
                    "Invalid MFA challenge role.");
        }

        if (claims.get("userId", Long.class) == null) {

            throw new IllegalArgumentException(
                    "Invalid MFA challenge account.");
        }

        return claims;
    }

    public Claims extractClaims(String token) {

        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public boolean isTokenValid(String token) {

        try {
            Claims claims = extractClaims(token);

            return "ACCESS".equals(
                    claims.get("tokenType", String.class));

        } catch (Exception e) {
            return false;
        }
    }
}
