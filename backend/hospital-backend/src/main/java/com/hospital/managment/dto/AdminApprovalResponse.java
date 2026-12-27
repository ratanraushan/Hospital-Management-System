
package com.hospital.managment.dto;

public class AdminApprovalResponse {

    private Long id;
    private String name;
    private String username;
    private String email;
    private String accountStatus;

    public AdminApprovalResponse() {
    }

    public AdminApprovalResponse(
            Long id,
            String name,
            String username,
            String email,
            String accountStatus) {

        this.id = id;
        this.name = name;
        this.username = username;
        this.email = email;
        this.accountStatus = accountStatus;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getAccountStatus() {
        return accountStatus;
    }

    public void setAccountStatus(String accountStatus) {
        this.accountStatus = accountStatus;
    }
}
