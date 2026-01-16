package com.ivanmorr.wsda_project.controllers;

import com.ivanmorr.wsda_project.models.Technician;
import com.ivanmorr.wsda_project.security.CustomUserDetails;
import com.ivanmorr.wsda_project.services.TechnicianService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/manager")
public class ManagerController {

    private final TechnicianService technicianService;

    public ManagerController(TechnicianService technicianService) {
        this.technicianService = technicianService;
    }

    /**
     * Verifica se c'è un gestore autenticato
     * GET /api/manager/check-session
     */
    @GetMapping("/check-session")
    public ResponseEntity<Map<String, Object>> checkSession(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Map<String, Object> response = new HashMap<>();

        if (userDetails != null) {
            response.put("authenticated", true);
            response.put("managerId", userDetails.getId());
            response.put("name", userDetails.getName());
            response.put("surname", userDetails.getSurname());
        } else {
            response.put("authenticated", false);
        }

        return ResponseEntity.ok(response);
    }

    /**
     * Crea un nuovo tecnico
     * POST /api/manager/technicians/create
     */
    @PostMapping("/technicians/create")
    public ResponseEntity<Map<String, Object>> createTechnician(
            @RequestParam String name,
            @RequestParam String surname,
            @RequestParam String email,
            @RequestParam String password,
            @RequestParam(required = false) String phoneNumber) {

        Map<String, Object> response = new HashMap<>();

        try {
            // Crea il nuovo tecnico
            Technician technician = technicianService.register(name, surname, email, password, phoneNumber);

            response.put("success", true);
            response.put("message", "Tecnico creato con successo");
            response.put("technicianId", technician.getId());
            response.put("name", technician.getName());
            response.put("surname", technician.getSurname());
            response.put("email", technician.getEmail());
            response.put("phoneNumber", technician.getPhoneNumber());
            response.put("createdAt", technician.getCreatedAt().toString());

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);

        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Errore durante la creazione del tecnico: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Elimina un tecnico
     * DELETE /api/manager/technicians/{id}
     */
    @DeleteMapping("/technicians/{id}")
    public ResponseEntity<Map<String, Object>> deleteTechnician(
            @PathVariable String id) {

        Map<String, Object> response = new HashMap<>();

        try {
            boolean deleted = technicianService.deleteTechnician(id);

            if (deleted) {
                response.put("success", true);
                response.put("message", "Tecnico eliminato con successo");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Tecnico non trovato");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Errore durante l'eliminazione: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Ottiene la lista di tutti i tecnici in formato XML
     * GET /api/manager/technicians-status
     */
    @GetMapping(value = "/technicians-status", produces = "application/xml")
    public ResponseEntity<String> getTechniciansStatus() {
        try {
            // Recupera tutti i tecnici
            List<Technician> technicians = technicianService.findAllTechnicians();

            StringBuilder xmlBuilder = new StringBuilder();
            xmlBuilder.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
            xmlBuilder.append("<tech_response success=\"true\">\n");
            xmlBuilder.append("  <technicians>\n");

            for (Technician technician : technicians) {
                xmlBuilder.append(String.format(
                        "    <tech id=\"%s\">\n" +
                                "      <nome>%s</nome>\n" +
                                "      <cognome>%s</cognome>\n" +
                                "      <email>%s</email>\n" +
                                "      <n_telefono>%s</n_telefono>\n" +
                                "      <data_registrazione>%s</data_registrazione>\n" +
                                "    </tech>\n",
                        technician.getId(),
                        technician.getName(),
                        technician.getSurname(),
                        technician.getEmail(),
                        technician.getPhoneNumber() != null ? technician.getPhoneNumber() : "",
                        technician.getCreatedAt() != null ? technician.getCreatedAt().toString() : ""));
            }

            xmlBuilder.append("  </technicians>\n");
            xmlBuilder.append("</tech_response>");

            return ResponseEntity.ok()
                    .header("Content-Type", "application/xml; charset=UTF-8")
                    .body(xmlBuilder.toString());

        } catch (Exception e) {
            String errorXml = String.format(
                    "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n" +
                            "<tech_response success=\"false\">\n" +
                            "  <message>Errore nel caricamento dei tecnici: %s</message>\n" +
                            "</tech_response>",
                    e.getMessage());

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .header("Content-Type", "application/xml; charset=UTF-8")
                    .body(errorXml);
        }
    }
}
