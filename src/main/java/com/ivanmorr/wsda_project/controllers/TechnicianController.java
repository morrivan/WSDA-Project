package com.ivanmorr.wsda_project.controllers;

import com.ivanmorr.wsda_project.models.Distributor;
import com.ivanmorr.wsda_project.models.Technician;
import com.ivanmorr.wsda_project.services.DistributorService;
import com.ivanmorr.wsda_project.services.TechnicianService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/maintenance")
public class TechnicianController {

    private final TechnicianService technicianService;
    private final DistributorService distributorService;
    private final RestTemplate restTemplate;
    
    // URL del servizio di monitoraggio JakartaEE
    private static final String MONITORING_SERVICE_URL = "http://localhost:8081/wsda_monitoraggio_war_exploded/api/monitoring";

    public TechnicianController(TechnicianService technicianService, DistributorService distributorService) {
        this.technicianService = technicianService;
        this.distributorService = distributorService;
        this.restTemplate = new RestTemplate();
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
            // Sincronizza con il servizio di monitoraggio
            updateMonitoringStatus(id, "ACTIVE");
            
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
            // Sincronizza con il servizio di monitoraggio (SUSPENDED = manutenzione)
            updateMonitoringStatus(id, "SUSPENDED");
            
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
    
    // ==================== METODI DI INTEGRAZIONE CON JAKARTA EE ====================
    
    /**
     * Aggiorna lo stato di un distributore nel servizio di monitoraggio JakartaEE
     */
    private void updateMonitoringStatus(String distributorId, String status) {
        try {
            String url = MONITORING_SERVICE_URL + "/distributors/activate/" + distributorId + "?status=" + status;
            
            restTemplate.postForObject(url, null, Map.class);
            
            System.out.println("Stato distributore " + distributorId + " aggiornato a " + status + " nel servizio di monitoraggio");
            
        } catch (Exception e) {
            // Log l'errore ma non bloccare l'operazione
            System.err.println("Errore durante l'aggiornamento stato nel servizio di monitoraggio: " + e.getMessage());
        }
    }
}
