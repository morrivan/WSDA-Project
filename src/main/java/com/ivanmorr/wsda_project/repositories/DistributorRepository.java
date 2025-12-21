package com.ivanmorr.wsda_project.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.ivanmorr.wsda_project.models.Distributor;

@Repository
public interface DistributorRepository extends JpaRepository<Distributor, String> {
    // String perchè l'ID è del tipo "D001", "D002", ecc..
    
    // Optional<Distributor> findfindBy(String id);
}
