package com.ivanmorr.wsda_project.services;

import com.ivanmorr.wsda_project.models.Manager;
import com.ivanmorr.wsda_project.repositories.ManagerRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class ManagerService {

    private final ManagerRepository managerRepository;
    
    public ManagerService(ManagerRepository managerRepository) {
        this.managerRepository = managerRepository;
    }
    
    /**
     * Trova un gestore per email
     */
    public Optional<Manager> findByEmail(String email) {
        return managerRepository.findByEmail(email);
    }
    
    /**
     * Trova un gestore per Id
     */
    public Optional<Manager> findById(Long id) {
        return managerRepository.findById(id);
    }
    
    /**
     * Login del gestore (verifica email e password)
     * NOTA: In futuro andrà sostituito con Spring Security
     */
    public Optional<Manager> login(String email, String password) {
        Optional<Manager> manager = managerRepository.findByEmail(email);
        
        if (manager.isEmpty()) {
            return Optional.empty();
        }
        
        // if (!manager.get().getPassword().equals(password)) {
        //     return Optional.empty();
        // }
        
        return manager;
    }
    
    /**
     * Registra un nuovo gestore
     * 
     */
    // TODO: da eliminare
    // @Transactional
    // public Manager register(String name, String surname, String email, String password) {
    //     // Verifica che l'email non sia già in uso
    //     if (managerRepository.findByEmail(email).isPresent()) {
    //         throw new IllegalArgumentException("Email già in uso");
    //     }
        
    //     Manager manager = new Manager();
    //     manager.setName(name);
    //     manager.setSurname(surname);
    //     manager.setEmail(email);
    //     manager.setPassword(password); // TODO: encypt della password
        
    //     return managerRepository.save(manager);
    // }
}
