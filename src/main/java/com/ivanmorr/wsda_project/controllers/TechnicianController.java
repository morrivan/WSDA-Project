package com.ivanmorr.wsda_project.controllers;

import com.ivanmorr.wsda_project.models.Technician;
import com.ivanmorr.wsda_project.services.TechnicianService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/maintenance")
public class TechnicianController {

    private final TechnicianService technicianService;

    public TechnicianController(TechnicianService technicianService) {
        this.technicianService = technicianService;
    }

    /**
     * Login del tecnico manutentore
     * POST /api/maintenance/login
     */
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @RequestParam String email,
            @RequestParam String password,
            HttpSession session) {
        
        Map<String, Object> response = new HashMap<>();
        
        Optional<Technician> technician = technicianService.login(email, password);
        
        if (technician.isPresent()) {
            // Salva l'ID del tecnico nella sessione
            session.setAttribute("technicianId", technician.get().getId());
            
            response.put("success", true);
            response.put("message", "Login effettuato con successo");
            response.put("technicianId", technician.get().getId());
            response.put("name", technician.get().getName());
            response.put("surname", technician.get().getSurname());
            
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "Credenziali non valide o account disabilitato");
            
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
    }

    /**
     * Logout del tecnico
     * POST /api/maintenance/logout
     */
    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout(HttpSession session) {
        Map<String, Object> response = new HashMap<>();
        
        session.removeAttribute("technicianId");
        session.invalidate();
        
        response.put("success", true);
        response.put("message", "Logout effettuato con successo");
        
        return ResponseEntity.ok(response);
    }

    /**
     * Verifica se c'è un tecnico autenticato
     * GET /api/maintenance/check-session
     */
    @GetMapping("/check-session")
    public ResponseEntity<Map<String, Object>> checkSession(HttpSession session) {
        Map<String, Object> response = new HashMap<>();
        
        String technicianId = (String) session.getAttribute("technicianId");
        
        if (technicianId != null) {
            Optional<Technician> technician = technicianService.findById(technicianId);
            
            if (technician.isPresent()) {
                response.put("authenticated", true);
                response.put("technicianId", technician.get().getId());
                response.put("name", technician.get().getName());
                response.put("surname", technician.get().getSurname());
                
                return ResponseEntity.ok(response);
            }
        }
        
        response.put("authenticated", false);
        
        return ResponseEntity.ok(response);
    }
}
