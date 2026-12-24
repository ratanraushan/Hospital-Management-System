
package com.hospital.managment.repository;

import com.hospital.managment.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    // ==========================================
    // USERNAME AND ROLE
    // ==========================================

    Optional<User> findByUsernameAndRole(
            String username,
            String role
    );

    boolean existsByUsername(String username);


    // ==========================================
    // DOCTOR ACCOUNT
    // ==========================================

    Optional<User> findByDoctorId(String doctorId);


    // ==========================================
    // EMAIL
    // ==========================================

    Optional<User> findByEmailIgnoreCase(String email);
    Optional<User> findByEmailIgnoreCaseAndUsernameAndRole(
        String email,
        String username,
        String role
);

    boolean existsByEmailIgnoreCase(String email);

    List<User> findAllByEmailIgnoreCase(String email);


    // ==========================================
    // PHONE
    // ==========================================

    List<User> findAllByPhone(String phone);

    boolean existsByPhone(String phone);


    // ==========================================
    // GOOGLE AUTHENTICATION
    // ==========================================

    Optional<User> findByGoogleSub(String googleSub);

    boolean existsByGoogleSub(String googleSub);


    // ==========================================
    // ACCOUNT SECURITY
    // ==========================================

    List<User> findAllByRoleIgnoreCase(String role);

    List<User> findAllByAccountStatus(String accountStatus);

    List<User> findAllByMfaRequiredTrue();

}
