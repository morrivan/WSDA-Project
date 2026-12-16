package com.ivanmorr.wsda_project.controllers;

import org.springframework.beans.factory.annotation.Value;
import com.ivanmorr.wsda_project.models.Distributor;
import com.ivanmorr.wsda_project.security.CustomUserDetails;
import com.ivanmorr.wsda_project.services.DistributorService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/maintenance")
public class TechnicianController {

    private final DistributorService distributorService;
    private final RestTemplate restTemplate;

    // URL del servizio di monitoraggio JakartaEE (configurabile in application.properties)
    @Value("${monitoring.service.url}")
    private String monitoringServiceUrl;

    public TechnicianController(DistributorService distributorService) {
        this.distributorService = distributorService;
        this.restTemplate = new RestTemplate();
    }

    /**
     * Verifica se c'è un tecnico autenticato
     * GET /api/maintenance/check-session
     */
    @GetMapping("/check-session")
    public ResponseEntity<Map<String, Object>> checkSession(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Map<String, Object> response = new HashMap<>();

        if (userDetails != null) {
            response.put("authenticated", true);
            response.put("technicianId", userDetails.getId());
            response.put("name", userDetails.getName());
            response.put("surname", userDetails.getSurname());
        } else {
            response.put("authenticated", false);
        }

        return ResponseEntity.ok(response);
    }

    /**
     * Ripristina tutti i livelli di fornitura di un distributore al 100%
     * POST /api/maintenance/distributor/{id}/refill
     */
    @PostMapping("/distributor/{id}/refill")
    public ResponseEntity<Map<String, Object>> refillDistributor(
            @PathVariable String id) {

        Map<String, Object> response = new HashMap<>();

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
            @PathVariable String id) {

        Map<String, Object> response = new HashMap<>();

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
            @PathVariable String id) {

        Map<String, Object> response = new HashMap<>();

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

    // ==================== METODI DI INTEGRAZIONE CON JAKARTA EE
    // ====================

    /**
     * Aggiorna lo stato di un distributore nel servizio di monitoraggio JakartaEE
     */
    private void updateMonitoringStatus(String distributorId, String status) {
        try {
            String url = monitoringServiceUrl + "/distributors/activate/" + distributorId + "?status=" + status;

            restTemplate.postForObject(url, null, Map.class);

            System.out.println("Stato distributore " + distributorId + " aggiornato a " + status
                    + " nel servizio di monitoraggio");

        } catch (Exception e) {
            // Log l'errore ma non bloccare l'operazione
            System.err.println("Errore durante l'aggiornamento stato nel servizio di monitoraggio: " + e.getMessage());
        }
    }
}
