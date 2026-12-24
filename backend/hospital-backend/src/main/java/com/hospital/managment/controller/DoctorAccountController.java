package com.hospital.managment.controller;

import com.hospital.managment.dto.DoctorAccountRequest;
import com.hospital.managment.service.DoctorAccountService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/doctor-account")
@CrossOrigin(origins = "http://localhost:5173")
public class DoctorAccountController {

    private final DoctorAccountService doctorAccountService;

    public DoctorAccountController(
            DoctorAccountService doctorAccountService) {

        this.doctorAccountService = doctorAccountService;
    }


    // =========================================
    // CREATE DOCTOR ACCOUNT
    // =========================================

    @PostMapping("/register")
    public ResponseEntity<?> createDoctorAccount(
            @RequestBody DoctorAccountRequest request) {

        try {

            doctorAccountService.createDoctorAccount(
                    request
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Doctor account created successfully"
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }
}