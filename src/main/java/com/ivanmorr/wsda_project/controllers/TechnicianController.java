package com.ivanmorr.wsda_project.controllers;

import com.ivanmorr.wsda_project.models.Distributor;
import com.ivanmorr.wsda_project.models.Technician;
import com.ivanmorr.wsda_project.services.DistributorService;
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
    private final DistributorService distributorService;

    public TechnicianController(TechnicianService technicianService, DistributorService distributorService) {
        this.technicianService = technicianService;
        this.distributorService = distributorService;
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

    /**
     * Ripristina tutti i livelli di fornitura di un distributore al 100%
     * POST /api/maintenance/distributor/{id}/refill
     */
    @PostMapping("/distributor/{id}/refill")
    public ResponseEntity<Map<String, Object>> refillDistributor(
            @PathVariable String id,
            HttpSession session) {
        
        Map<String, Object> response = new HashMap<>();
        
        // Verifica autenticazione
        String technicianId = (String) session.getAttribute("technicianId");
        if (technicianId == null) {
            response.put("success", false);
            response.put("message", "Autenticazione richiesta");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
        
        Optional<Distributor> distributor = distributorService.refillSupplies(id);
        
        if (distributor.isPresent()) {
            response.put("success", true);
            response.put("message", "Rifornimenti ripristinati con successo");
            response.put("distributorId", distributor.get().getId());
            
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "Distributore non trovato");
            
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    /**
     * Cambia lo stato del distributore da MAINTENANCE ad ACTIVE
     * POST /api/maintenance/distributor/{id}/activate
     */
    @PostMapping("/distributor/{id}/activate")
    public ResponseEntity<Map<String, Object>> activateDistributor(
            @PathVariable String id,
            HttpSession session) {
        
        Map<String, Object> response = new HashMap<>();
        
        // Verifica autenticazione
        String technicianId = (String) session.getAttribute("technicianId");
        if (technicianId == null) {
            response.put("success", false);
            response.put("message", "Autenticazione richiesta");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
        
        Optional<Distributor> distributor = distributorService.setActiveStatus(id);
        
        if (distributor.isPresent()) {
            response.put("success", true);
            response.put("message", "Distributore attivato con successo");
            response.put("distributorId", distributor.get().getId());
            response.put("status", distributor.get().getStatus().toString());
            
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "Distributore non trovato");
            
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    /**
     * Cambia lo stato del distributore ad MAINTENANCE
     * POST /api/maintenance/distributor/{id}/maintenance
     */
    @PostMapping("/distributor/{id}/maintenance")
    public ResponseEntity<Map<String, Object>> setMaintenanceDistributor(
            @PathVariable String id,
            HttpSession session) {
        
        Map<String, Object> response = new HashMap<>();
        
        // Verifica autenticazione
        String technicianId = (String) session.getAttribute("technicianId");
        if (technicianId == null) {
            response.put("success", false);
            response.put("message", "Autenticazione richiesta");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
        
        Optional<Distributor> distributor = distributorService.setMaintenanceStatus(id);
        
        if (distributor.isPresent()) {
            response.put("success", true);
            response.put("message", "Distributore messo in manutenzione con successo");
            response.put("distributorId", distributor.get().getId());
            response.put("status", distributor.get().getStatus().toString());
            
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "Distributore non trovato");
            
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }
}
