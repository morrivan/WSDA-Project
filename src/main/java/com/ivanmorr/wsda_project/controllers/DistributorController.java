package com.ivanmorr.wsda_project.controllers;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ivanmorr.wsda_project.models.Distributor;
import com.ivanmorr.wsda_project.services.DistributorService;
import org.springframework.web.bind.annotation.GetMapping;


@RestController
@RequestMapping("/api/distributor")
public class DistributorController {
    private final DistributorService distributorService;

    public DistributorController(DistributorService distributorService) {
        this.distributorService = distributorService;
    }

    // Endpoint GET /api/distributor/{id}
    // Restituisce le informazioni del distributore
    @GetMapping("/{id}")
    public ResponseEntity<?> getDistributorInfo(@PathVariable String id) {
        Optional<Distributor> distributor = distributorService.findDistributorById(id);

        if (distributor.isEmpty()) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Distributore non trovato");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }

        Distributor dist = distributor.get();

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("id", dist.getId());
        response.put("location", dist.getLocation());
        response.put("status", dist.getStatus().name());
        response.put("statusDisplay", dist.getStatus().getDisplayName());
        response.put("lastConnection", dist.getLastConnection());

        return ResponseEntity.ok(response);
    }
}
