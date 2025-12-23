package com.ivanmorr.wsda_project.repositories;

import com.ivanmorr.wsda_project.models.BeverageSupplyRequirement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BeverageSupplyRequirementRepository extends JpaRepository<BeverageSupplyRequirement, Long> {
    
    /**
     * Trova tutti i rifornimenti necessari per una bevanda
     */
    List<BeverageSupplyRequirement> findByBeverageId(Long beverageId);
}
