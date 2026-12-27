
package com.hospital.managment.config;

import java.io.IOException;
import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.hospital.managment.service.JwtService;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;

    public JwtAuthenticationFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    // ==========================================
    // SKIP JWT VALIDATION FOR PUBLIC AUTH APIs
    // ==========================================

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {

        String path = request.getServletPath();

        // Login, Google login, registration, OTP,
        // password reset and Admin MFA challenge APIs
        // do not require an existing access JWT.
        return path.equals("/api/auth")
                || path.startsWith("/api/auth/");
    }

    // ==========================================
    // JWT AUTHENTICATION FILTER
    // ==========================================

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String header = request.getHeader(HttpHeaders.AUTHORIZATION);

        if (header != null && header.startsWith("Bearer ")) {

            String token = header.substring(7);

            try {

                // Only ACCESS tokens are allowed for normal authentication.
                // Admin MFA challenge tokens cannot authenticate protected APIs.
                if (!jwtService.isTokenValid(token)) {
                    rejectToken(response);
                    return;
                }

                Claims claims = jwtService.extractClaims(token);

                String username = claims.getSubject();
                String role = claims.get("role", String.class);

                if (username == null || username.isBlank()
                        || role == null || role.isBlank()) {

                    rejectToken(response);
                    return;
                }

                if (SecurityContextHolder.getContext()
                        .getAuthentication() == null) {

                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(
                                    username,
                                    null,
                                    List.of(
                                            new SimpleGrantedAuthority(
                                                    "ROLE_" + role.toUpperCase()
                                            )
                                    )
                            );

                    SecurityContextHolder.getContext()
                            .setAuthentication(authentication);
                }

            } catch (Exception exception) {

                SecurityContextHolder.clearContext();

                rejectToken(response);
                return;
            }
        }

        filterChain.doFilter(request, response);
    }

    // ==========================================
    // REJECT INVALID JWT
    // ==========================================

    private void rejectToken(HttpServletResponse response)
            throws IOException {

        response.setStatus(HttpStatus.UNAUTHORIZED.value());
        response.setContentType("application/json");

        response.getWriter().write(
                "{\"message\":\"Invalid or expired JWT token\"}"
        );
    }
}
