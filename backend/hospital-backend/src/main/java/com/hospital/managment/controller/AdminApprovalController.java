
package com.hospital.managment.controller;

import com.hospital.managment.dto.AdminApprovalResponse;
import com.hospital.managment.service.AdminApprovalService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin-approval")
public class AdminApprovalController {

    private final AdminApprovalService adminApprovalService;

    public AdminApprovalController(
            AdminApprovalService adminApprovalService) {
        this.adminApprovalService = adminApprovalService;
    }

    // ==========================================
    // GET PENDING ADMIN REQUESTS
    // ==========================================

    @GetMapping("/pending")
    public ResponseEntity<?> getPendingAdmins(
            Principal principal) {

        try {
            List<AdminApprovalResponse> requests =
                    adminApprovalService.getPendingAdmins(
                            principal.getName()
                    );

            return ResponseEntity.ok(requests);

        } catch (RuntimeException exception) {
            return errorResponse(exception);
        }
    }

    // ==========================================
    // APPROVE ADMIN REQUEST
    // ==========================================

    @PutMapping("/{id}/approve")
    public ResponseEntity<?> approveAdmin(
            @PathVariable Long id,
            Principal principal) {

        try {
            String message =
                    adminApprovalService.approveAdmin(
                            principal.getName(),
                            id
                    );

            return ResponseEntity.ok(
                    Map.of("message", message)
            );

        } catch (RuntimeException exception) {
            return errorResponse(exception);
        }
    }

    // ==========================================
    // REJECT ADMIN REQUEST
    // ==========================================

    @PutMapping("/{id}/reject")
    public ResponseEntity<?> rejectAdmin(
            @PathVariable Long id,
            Principal principal) {

        try {
            String message =
                    adminApprovalService.rejectAdmin(
                            principal.getName(),
                            id
                    );

            return ResponseEntity.ok(
                    Map.of("message", message)
            );

        } catch (RuntimeException exception) {
            return errorResponse(exception);
        }
    }

    // ==========================================
    // EDIT PENDING ADMIN REQUEST
    // ==========================================

    @PutMapping("/{id}/edit")
    public ResponseEntity<?> editAdmin(
            @PathVariable Long id,
            @RequestBody Map<String, String> request,
            Principal principal) {

        try {
            AdminApprovalResponse updatedAdmin =
                    adminApprovalService.editAdmin(
                            principal.getName(),
                            id,
                            request.get("name"),
                            request.get("username"),
                            request.get("email")
                    );

            return ResponseEntity.ok(updatedAdmin);

        } catch (RuntimeException exception) {
            return errorResponse(exception);
        }
    }


    // ==========================================
    // ERROR RESPONSE
    // ==========================================

    private ResponseEntity<Map<String, String>> errorResponse(
            RuntimeException exception) {

        String message = exception.getMessage() == null
                ? "Unable to process Admin approval request."
                : exception.getMessage();

        HttpStatus status = HttpStatus.BAD_REQUEST;

        if (message.contains("authorization")
                || message.contains("authorized")
                || message.contains("Authentication required")) {
            status = HttpStatus.FORBIDDEN;
        }

        if (message.contains("not found")) {
            status = HttpStatus.NOT_FOUND;
        }

        Map<String, String> response = new HashMap<>();
        response.put("message", message);

        return ResponseEntity.status(status).body(response);
    }
}
