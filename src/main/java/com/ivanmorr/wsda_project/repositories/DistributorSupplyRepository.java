package com.ivanmorr.wsda_project.repositories;

import com.ivanmorr.wsda_project.models.DistributorSupply;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DistributorSupplyRepository extends JpaRepository<DistributorSupply, Long> {
    
    /**
     * Trova il rifornimento di un distributore per un tipo specifico
     */
    Optional<DistributorSupply> findByDistributorIdAndSupplyTypeId(String distributorId, Long supplyTypeId);
}
