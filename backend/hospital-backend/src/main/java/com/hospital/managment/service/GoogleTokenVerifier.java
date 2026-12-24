
package com.hospital.managment.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GoogleTokenVerifier {

    private final JwtDecoder jwtDecoder;

    public GoogleTokenVerifier(
            @Value("${google.client-id}") String clientId) {

        NimbusJwtDecoder decoder =
                NimbusJwtDecoder.withJwkSetUri(
                        "https://www.googleapis.com/oauth2/v3/certs"
                ).build();

        OAuth2TokenValidator<Jwt> issuerValidator =
                JwtValidators.createDefaultWithIssuer(
                        "https://accounts.google.com"
                );

        OAuth2TokenValidator<Jwt> googleValidator = jwt -> {

            // Verify that the token was issued for this application
            List<String> audiences = jwt.getAudience();

            if (audiences == null ||
                    !audiences.contains(clientId)) {

                return OAuth2TokenValidatorResult.failure(
                        new OAuth2Error(
                                "invalid_token",
                                "Google token audience is invalid",
                                null
                        )
                );
            }

            // Verify Google's email_verified claim
            Boolean emailVerified =
                    jwt.getClaimAsBoolean("email_verified");

            if (!Boolean.TRUE.equals(emailVerified)) {

                return OAuth2TokenValidatorResult.failure(
                        new OAuth2Error(
                                "invalid_token",
                                "Google email is not verified",
                                null
                        )
                );
            }

            // Verify that the Google account has a subject identifier
            String subject = jwt.getSubject();

            if (subject == null || subject.isBlank()) {

                return OAuth2TokenValidatorResult.failure(
                        new OAuth2Error(
                                "invalid_token",
                                "Google account identifier is missing",
                                null
                        )
                );
            }

            return OAuth2TokenValidatorResult.success();
        };

        decoder.setJwtValidator(
                token -> {
                    OAuth2TokenValidatorResult issuerResult =
                            issuerValidator.validate(token);

                    if (issuerResult.hasErrors()) {
                        return issuerResult;
                    }

                    return googleValidator.validate(token);
                }
        );

        this.jwtDecoder = decoder;
    }

    public Jwt verify(String idToken) {

        if (idToken == null || idToken.isBlank()) {
            throw new JwtException("Google ID token is missing");
        }

        return jwtDecoder.decode(idToken);
    }
}
