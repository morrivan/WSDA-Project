package com.ivanmorr.wsda_project.repositories;

import com.ivanmorr.wsda_project.models.Purchase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface PurchaseRepository extends JpaRepository<Purchase, Long> {

    /**
     * Conta il numero di acquisti effettuati da un distributore in un intervallo di tempo
     */
    @Query("SELECT COUNT(p) FROM Purchase p WHERE p.distributor.id = :distributorId AND p.timestamp BETWEEN :startTime AND :endTime")
    Long countByDistributorAndTimestampBetween(@Param("distributorId") String distributorId,
                                               @Param("startTime") LocalDateTime startTime,
                                               @Param("endTime") LocalDateTime endTime);
}
