package com.ivanmorr.wsda_project.services;

import com.ivanmorr.wsda_project.models.Technician;
import com.ivanmorr.wsda_project.repositories.TechnicianRepository;
import com.ivanmorr.wsda_project.utils.IdGenerator;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class TechnicianService {

    private final IdGenerator idGenerator;
    private final TechnicianRepository technicianRepository;
    
    public TechnicianService(TechnicianRepository technicianRepository, IdGenerator idGenerator) {
        this.technicianRepository = technicianRepository;
        this.idGenerator = idGenerator;
    }
    
    /**
     * Trova un tecnico per email
     */
    public Optional<Technician> findByEmail(String email) {
        return technicianRepository.findByEmail(email);
    }
    
    /**
     * Trova un tecnico per Id
     */
    public Optional<Technician> findById(String id) {
        return technicianRepository.findById(id);
    }
    
    /**
     * Login del tecnico (verifica email e password)
     * NOTA: In futuro andrà sostituito con Spring Security
     */
    public Optional<Technician> login(String email, String password) {
        Optional<Technician> technician = technicianRepository.findByEmail(email);
        
        if (technician.isEmpty()) {
            return Optional.empty();
        }
        
        // if (!technician.get().getPassword().equals(password)) {
        //     return Optional.empty();
        // }
        
        return technician;
    }
    
    /**
     * Registra un nuovo tecnico
     * Verrà usato dal gestore
     */
    @Transactional
    public Technician register(String name, String surname, String email, String password, String phoneNumber) {
        // Verifica che l'email non sia già in uso
        if (technicianRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("Email già in uso");
        }
        
        // Genera un nuovo ID
        String newId = idGenerator.generateNextId("technicians", "T", "id");
        
        Technician technician = new Technician();
        technician.setId(newId);
        technician.setName(name);
        technician.setSurname(surname);
        technician.setEmail(email);
        technician.setPassword(password); // TODO: mettere encrypt
        technician.setPhoneNumber(phoneNumber);
        technician.setCreatedAt(LocalDateTime.now());
        
        return technicianRepository.save(technician);
    }

    /**
     * Elimina un tecnico dato l'ID
     */
    @Transactional
    public boolean deleteTechnician(String id) {
        Optional<Technician> technician = technicianRepository.findById(id);
        if (technician.isPresent()) {
            technicianRepository.delete(technician.get());
            return true;
        }
        return false;
    }

    /**
     * Trova tutti i tecnici
     */
    public List<Technician> findAllTechnicians() {
        return technicianRepository.findAll();
    }
}
