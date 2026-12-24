package com.hospital.managment.repository;

import com.hospital.managment.entity.AdminMfaRecoveryCode;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AdminMfaRecoveryCodeRepository
        extends JpaRepository<AdminMfaRecoveryCode, Long> {

    List<AdminMfaRecoveryCode> findAllByUserIdAndUsedAtIsNull(Long userId);

    long countByUserIdAndUsedAtIsNull(Long userId);

    void deleteAllByUserId(Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT r FROM AdminMfaRecoveryCode r
        WHERE r.userId = :userId AND r.usedAt IS NULL
        """)
    List<AdminMfaRecoveryCode> findUnusedByUserIdForUpdate(
            @Param("userId") Long userId
    );
}