
package com.hospital.managment.dto;

public class LoginResponse {

    private String message;
    private String username;
    private String role;
    private String patientId;
    private String doctorId;
    private String token;

    // Admin MFA fields
    private boolean mfaRequired;
    private String mfaChallengeToken;

    // Existing constructor - preserved
    public LoginResponse(
            String message,
            String username,
            String role,
            String patientId,
            String doctorId) {

        this(
                message,
                username,
                role,
                patientId,
                doctorId,
                null
        );
    }

    // Existing JWT constructor - preserved
    public LoginResponse(
            String message,
            String username,
            String role,
            String patientId,
            String doctorId,
            String token) {

        this.message = message;
        this.username = username;
        this.role = role;
        this.patientId = patientId;
        this.doctorId = doctorId;
        this.token = token;
        this.mfaRequired = false;
        this.mfaChallengeToken = null;
    }

    // Constructor for Admin MFA challenge response
    public LoginResponse(
            String message,
            String username,
            String role,
            boolean mfaRequired,
            String mfaChallengeToken) {

        this.message = message;
        this.username = username;
        this.role = role;
        this.patientId = null;
        this.doctorId = null;
        this.token = null;
        this.mfaRequired = mfaRequired;
        this.mfaChallengeToken = mfaChallengeToken;
    }

    public String getMessage() {
        return message;
    }

    public String getUsername() {
        return username;
    }

    public String getRole() {
        return role;
    }

    public String getPatientId() {
        return patientId;
    }

    public String getDoctorId() {
        return doctorId;
    }

    public String getToken() {
        return token;
    }

    public boolean isMfaRequired() {
        return mfaRequired;
    }

    public String getMfaChallengeToken() {
        return mfaChallengeToken;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public void setPatientId(String patientId) {
        this.patientId = patientId;
    }

    public void setDoctorId(String doctorId) {
        this.doctorId = doctorId;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public void setMfaRequired(boolean mfaRequired) {
        this.mfaRequired = mfaRequired;
    }

    public void setMfaChallengeToken(String mfaChallengeToken) {
        this.mfaChallengeToken = mfaChallengeToken;
    }
}
