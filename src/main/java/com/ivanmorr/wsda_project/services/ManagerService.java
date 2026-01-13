package com.ivanmorr.wsda_project.services;

import com.ivanmorr.wsda_project.models.Manager;
import com.ivanmorr.wsda_project.repositories.ManagerRepository;

import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class ManagerService {

    private final ManagerRepository managerRepository;

    public ManagerService(ManagerRepository managerRepository) {
        this.managerRepository = managerRepository;
    }

    // trova gestore tramite email
    public Optional<Manager> findByEmail(String email) {
        return managerRepository.findByEmail(email);
    }

    // trova gestore per id
    public Optional<Manager> findById(Long id) {
        return managerRepository.findById(id);
    }

    /**
     * Login del gestore (verifica email e password)
     * NOTE: In futuro andrà sostituito con Spring Security
     */
    public Optional<Manager> login(String email, String password) {
        Optional<Manager> manager = managerRepository.findByEmail(email);

        if (manager.isEmpty()) {
            return Optional.empty();
        }

        // if (!manager.get().getPassword().equals(password)) {
        // return Optional.empty();
        // }

        return manager;
    }

}
