package com.ivanmorr.wsda_project.controllers;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ivanmorr.wsda_project.models.Customer;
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
    @GetMapping(value = "/{id}")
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

    // Endpoint GET: /api/distributor/{id}/connected-user
    // Restituisce l'utente connesso al distributore (formato XML)
    @GetMapping(value = "/{id}/connected-user", produces = "application/xml")
    public ResponseEntity<String> getConnectedUser(@PathVariable String id) {

        // Verifica che il distributore esista
        Optional<Distributor> distributor = distributorService.findDistributorById(id);
        if (distributor.isEmpty()) {
            String xml = """
                    <?xml version="1.0" encoding="UTF-8"?>
                    <userResponse success="false"
                                  xmlns="http://www.coffeesystem.unipa.it/users"
                                  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                                  xsi:schemaLocation="http://www.coffeesystem.unipa.it/users connected_user_schema.xsd">
                      <message>Distributore non trovato</message>
                    </userResponse>
                    """;
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .header("Content-Type", "application/xml; charset=UTF-8")
                    .body(xml);
        }

        Optional<Customer> connectedUser = distributorService.findConnectedUser(id);

        if (connectedUser.isEmpty()) {
            // Nessun utente connesso - risposta XML
            String xml = """
                    <?xml version="1.0" encoding="UTF-8"?>
                    <userResponse success="false"
                                  xmlns="http://www.coffeesystem.unipa.it/users"
                                  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                                  xsi:schemaLocation="http://www.coffeesystem.unipa.it/users connected_user_schema.xsd">
                      <message>Nessun utente connesso</message>
                    </userResponse>
                    """;

            return ResponseEntity.ok()
                    .header("Content-Type", "application/xml; charset=UTF-8")
                    .body(xml);
        }

        // Utente connesso - risposta XML
        Customer user = connectedUser.get();
        String xml = String.format(Locale.US, """
                <?xml version="1.0" encoding="UTF-8"?>
                <userResponse success="true"
                              xmlns="http://www.coffeesystem.unipa.it/users"
                              xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                              xsi:schemaLocation="http://www.coffeesystem.unipa.it/users connected_user_schema.xsd">
                  <user id="%s">
                    <name>%s</name>
                    <surname>%s</surname>
                    <email>%s</email>
                    <credito>%.2f</credito>
                  </user>
                </userResponse>
                """,
                user.getId(),
                user.getName(),
                user.getSurname(),
                user.getEmail(),
                user.getCredito());

        // System.out.println("Credito: " + user.getCredito());

        return ResponseEntity.ok()
                .header("Content-Type", "application/xml; charset=UTF-8")
                .body(xml);
    }

}
