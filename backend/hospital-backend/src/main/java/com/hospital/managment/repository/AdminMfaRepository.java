package com.hospital.managment.repository;

import com.hospital.managment.entity.AdminMfa;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import java.util.Optional;

public interface AdminMfaRepository extends JpaRepository<AdminMfa, Long> {

    Optional<AdminMfa> findByUserId(Long userId);

    boolean existsByUserId(Long userId);

    void deleteByUserId(Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT m FROM AdminMfa m WHERE m.userId = :userId")
    Optional<AdminMfa> findByUserIdForUpdate(@Param("userId") Long userId);
}