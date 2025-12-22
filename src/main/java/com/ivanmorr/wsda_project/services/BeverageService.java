package com.ivanmorr.wsda_project.services;

import com.ivanmorr.wsda_project.models.Beverage;
import com.ivanmorr.wsda_project.repositories.BeverageRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BeverageService {
    
    private final BeverageRepository beverageRepository;
    
    public BeverageService(BeverageRepository beverageRepository) {
        this.beverageRepository = beverageRepository;
    }
    
    /**
     * Trova tutte le bevande disponibili
     */
    public List<Beverage> findAllBeverages() {
        return beverageRepository.findAll();
    }
    
    /**
     * Trova una bevanda per ID
     */
    public Optional<Beverage> findById(String id) {
        return beverageRepository.findById(id);
    }
}
