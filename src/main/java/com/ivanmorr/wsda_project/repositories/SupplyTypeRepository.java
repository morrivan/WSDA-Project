package com.ivanmorr.wsda_project.repositories;

import com.ivanmorr.wsda_project.models.SupplyType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SupplyTypeRepository extends JpaRepository<SupplyType, Long> {
}
