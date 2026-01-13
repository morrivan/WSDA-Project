package com.ivanmorr.wsda_project.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.ivanmorr.wsda_project.models.Beverage;

@Repository
public interface BeverageRepository extends JpaRepository<Beverage, Long> {
    // Long perché l'ID è auto-generato
}
