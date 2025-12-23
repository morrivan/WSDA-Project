package com.ivanmorr.wsda_project.controllers;

import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ivanmorr.wsda_project.models.Beverage;
import com.ivanmorr.wsda_project.models.Customer;
import com.ivanmorr.wsda_project.models.Distributor;
import com.ivanmorr.wsda_project.services.BeverageService;
import com.ivanmorr.wsda_project.services.DistributorService;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping("/api/distributor")
public class DistributorController {
    private final DistributorService distributorService;
    private final BeverageService beverageService;

    public DistributorController(DistributorService distributorService,
                                BeverageService beverageService) {
        this.distributorService = distributorService;
        this.beverageService = beverageService;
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

    // Endpoint GET: /api/distributor/{id}/beverages
    // Restituisce la lista delle bevande disponibili (formato XML)
    @GetMapping(value = "/{id}/beverages", produces = "application/xml")
    public ResponseEntity<String> getBeverages(@PathVariable String id) {
        
        // Verifica che il distributore esista
        Optional<Distributor> distributor = distributorService.findDistributorById(id);
        if (distributor.isEmpty()) {
            String xml = """
                    <?xml version="1.0" encoding="UTF-8"?>
                    <beveragesResponse success="false"
                                       xmlns="http://www.coffeesystem.unipa.it/beverages"
                                       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                                       xsi:schemaLocation="http://www.coffeesystem.unipa.it/beverages beverages_schema.xsd">
                      <message>Distributore non trovato</message>
                    </beveragesResponse>
                    """;
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .header("Content-Type", "application/xml; charset=UTF-8")
                    .body(xml);
        }

        // Recupera tutte le bevande dal database
        List<Beverage> beverages = beverageService.findAllBeverages();

        if (beverages.isEmpty()) {
            String xml = """
                    <?xml version="1.0" encoding="UTF-8"?>
                    <beveragesResponse success="false"
                                       xmlns="http://www.coffeesystem.unipa.it/beverages"
                                       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                                       xsi:schemaLocation="http://www.coffeesystem.unipa.it/beverages beverages_schema.xsd">
                      <message>Nessuna bevanda disponibile</message>
                    </beveragesResponse>
                    """;
            return ResponseEntity.ok()
                    .header("Content-Type", "application/xml; charset=UTF-8")
                    .body(xml);
        }

        // Costruisci l'XML con tutte le bevande
        StringBuilder xmlBuilder = new StringBuilder();
        xmlBuilder.append("""
                <?xml version="1.0" encoding="UTF-8"?>
                <beveragesResponse success="true"
                                   xmlns="http://www.coffeesystem.unipa.it/beverages"
                                   xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                                   xsi:schemaLocation="http://www.coffeesystem.unipa.it/beverages beverages_schema.xsd">
                """);

        for (Beverage beverage : beverages) {
            xmlBuilder.append(String.format(Locale.US, """
                  <beverage id="%s">
                    <name>%s</name>
                    <icon>%s</icon>
                    <price>%.2f</price>
                    <dispensingTime>%d</dispensingTime>
                  </beverage>
                """,
                beverage.getId(),
                beverage.getName(),
                beverage.getIcon(),
                beverage.getPrice(),
                beverage.getDispensingTime()
            ));
        }

        xmlBuilder.append("</beveragesResponse>");

        return ResponseEntity.ok()
                .header("Content-Type", "application/xml; charset=UTF-8")
                .body(xmlBuilder.toString());
    }

    /**
     * Endpoint POST: /api/distributor/create
     * Crea un nuovo distributore con rifornimenti inizializzati a 100%
     * e registra il distributore nel servizio di monitoraggio JakartaEE
     */
    @PostMapping("/create")
    public ResponseEntity<Map<String, Object>> createDistributor(
            @RequestParam String location,
            @RequestParam(required = false) Double latitude,
            @RequestParam(required = false) Double longitude) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Crea il distributore nel database Spring Boot
            Distributor distributor = distributorService.createDistributor(location, latitude, longitude);
            
            // TODO: Registra il distributore nel servizio di monitoraggio JakartaEE
            // Fare una chiamata HTTP POST al servizio JakartaEE passando:
            // - distributorId: distributor.getId()
            // - location: distributor.getLocation()
            // - latitude: latitude (se fornita)
            // - longitude: longitude (se fornita)
            //
            // Esempio con RestTemplate o WebClient:
            // String monitoringServiceUrl = "http://localhost:8081/api/monitoring/distributors/register";
            // Map<String, Object> monitoringData = new HashMap<>();
            // monitoringData.put("distributorId", distributor.getId());
            // monitoringData.put("location", location);
            // if (latitude != null) monitoringData.put("latitude", latitude);
            // if (longitude != null) monitoringData.put("longitude", longitude);
            // restTemplate.postForObject(monitoringServiceUrl, monitoringData, Map.class);
            
            response.put("success", true);
            response.put("message", "Distributore creato con successo");
            response.put("distributorId", distributor.getId());
            response.put("location", distributor.getLocation());
            // Restituisci lat/lon nella risposta anche se non salvati nel DB
            if (latitude != null) response.put("latitude", latitude);
            if (longitude != null) response.put("longitude", longitude);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Errore durante la creazione del distributore: " + e.getMessage());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

}
