package com.ivanmorr.wsda_project.controllers;

import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import com.ivanmorr.wsda_project.models.Beverage;
import com.ivanmorr.wsda_project.models.Customer;
import com.ivanmorr.wsda_project.models.Distributor;
import com.ivanmorr.wsda_project.models.Purchase;
import com.ivanmorr.wsda_project.services.BeverageService;
import com.ivanmorr.wsda_project.services.DistributorService;
import com.ivanmorr.wsda_project.services.PurchaseService;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping("/api/distributor")
public class DistributorController {
    private final DistributorService distributorService;
    private final BeverageService beverageService;
    private final PurchaseService purchaseService;
    private final RestTemplate restTemplate;
    
    // URL del servizio di monitoraggio JakartaEE
    private static final String MONITORING_SERVICE_URL = "http://localhost:8081/wsda_monitoraggio_war_exploded/api/monitoring";

    public DistributorController(DistributorService distributorService,
                                BeverageService beverageService,
                                PurchaseService purchaseService) {
        this.distributorService = distributorService;
        this.beverageService = beverageService;
        this.purchaseService = purchaseService;
        this.restTemplate = new RestTemplate();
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
            
            // Registra il distributore nel servizio di monitoraggio JakartaEE
            registerInMonitoringService(distributor.getId(), location, latitude, longitude);
            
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

    /**
     * Endpoint GET: /api/distributor/machines-status
     * Restituisce lo stato di tutti i distributori in formato XML
     */
    @GetMapping(value = "/machines-status", produces = "application/xml")
    public ResponseEntity<String> getMachinesStatus() {
        try {
            // Recupera tutti i distributori
            List<Distributor> distributors = distributorService.findAllDistributors();
            
            // Costruisci l'XML
            StringBuilder xmlBuilder = new StringBuilder();
            xmlBuilder.append("""
                    <?xml version="1.0" encoding="UTF-8"?>
                    <machinesResponse success="true" 
                                      xmlns="http://www.coffeesystem.unipa.it/machines"
                                      xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                                      xsi:schemaLocation="http://www.coffeesystem.unipa.it/machines machines_status_schema.xsd">
                        <machines>
                    """);
            
            for (Distributor distributor : distributors) {
                // Conta le erogazioni di oggi
                Long dispensedToday = distributorService.countTodayDispenses(distributor.getId());
                
                xmlBuilder.append(String.format(Locale.US, """
                            <machine id="%s">
                                <location>%s</location>
                                <status>%s</status>
                                <lastConnection>%s</lastConnection>
                                <dispensedToday>%d</dispensedToday>
                                <supplies>
                    """,
                    distributor.getId(),
                    distributor.getLocation(),
                    distributor.getStatus().getDisplayName(),
                    distributor.getLastConnection() != null ? distributor.getLastConnection().toString() : "",
                    dispensedToday
                ));
                
                // Aggiungi i rifornimenti
                for (var supply : distributor.getSupplies()) {
                    xmlBuilder.append(String.format(Locale.US, """
                                    <supply>
                                        <name>%s</name>
                                        <icon>%s</icon>
                                        <level>%d</level>
                                    </supply>
                    """,
                        supply.getSupplyType().getName(),
                        supply.getSupplyType().getIcon(),
                        supply.getLevel()
                    ));
                }
                
                xmlBuilder.append("""
                                </supplies>
                            </machine>
                    """);
            }
            
            xmlBuilder.append("""
                        </machines>
                    </machinesResponse>
                    """);
            
            return ResponseEntity.ok()
                    .header("Content-Type", "application/xml; charset=UTF-8")
                    .body(xmlBuilder.toString());
                    
        } catch (Exception e) {
            String errorXml = String.format("""
                    <?xml version="1.0" encoding="UTF-8"?>
                    <machinesResponse success="false" 
                                      xmlns="http://www.coffeesystem.unipa.it/machines"
                                      xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                                      xsi:schemaLocation="http://www.coffeesystem.unipa.it/machines machines_status_schema.xsd">
                        <message>Errore nel caricamento delle macchine: %s</message>
                    </machinesResponse>
                    """,
                e.getMessage()
            );
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .header("Content-Type", "application/xml; charset=UTF-8")
                    .body(errorXml);
        }
    }

    /**
     * Endpoint DELETE: /api/distributor/{id}
     * Elimina un distributore dato l'ID
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteDistributor(@PathVariable String id) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            boolean deleted = distributorService.deleteDistributor(id);
            
            if (deleted) {
                // Rimuovi anche dal servizio di monitoraggio
                removeFromMonitoringService(id);
                
                response.put("success", true);
                response.put("message", "Distributore eliminato con successo");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Distributore non trovato");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Errore durante l'eliminazione: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Endpoint POST: /api/distributor/{id}/toggle-status
     * Cambia lo stato del distributore tra ACTIVE e INACTIVE
     */
    @PostMapping("/{id}/toggle-status")
    public ResponseEntity<Map<String, Object>> toggleDistributorStatus(@PathVariable String id) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<Distributor> updatedDistributor = distributorService.toggleDistributorStatus(id);
            
            if (updatedDistributor.isPresent()) {
                Distributor distributor = updatedDistributor.get();
                response.put("success", true);
                response.put("message", "Stato distributore aggiornato");
                response.put("distributorId", distributor.getId());
                response.put("status", distributor.getStatus().name());
                response.put("statusDisplay", distributor.getStatus().getDisplayName());
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Distributore non trovato");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Errore durante il cambio di stato: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Endpoint POST: /api/distributor/{id}/dispense/verify
     * Verifica la fattibilità dell'erogazione SENZA modificare i dati
     */
    @PostMapping("/{id}/dispense/verify")
    public ResponseEntity<Map<String, Object>> verifyDispense(
            @PathVariable String id,
            @RequestParam String customerId,
            @RequestParam Long beverageId,
            @RequestParam(defaultValue = "0") Integer sugarAmount) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Verifica l'acquisto senza modificare nulla
            Map<String, Object> verificationResult = purchaseService.verifyPurchase(customerId, beverageId, id, sugarAmount);
            
            response.put("success", true);
            response.put("message", "Erogazione verificata, procedere");
            response.putAll(verificationResult);
            
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Errore durante la verifica: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Endpoint POST: /api/distributor/{id}/dispense/complete
     * Completa l'erogazione DOPO che quella fisica è avvenuta
     * Modifica il database: decrementa credito e rifornimenti, salva l'acquisto
     */
    @PostMapping("/{id}/dispense/complete")
    public ResponseEntity<Map<String, Object>> completeDispense(
            @PathVariable String id,
            @RequestParam String customerId,
            @RequestParam Long beverageId,
            @RequestParam(defaultValue = "0") Integer sugarAmount) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Completa l'acquisto modificando il database
            Purchase purchase = purchaseService.completePurchase(customerId, beverageId, id, sugarAmount);
            
            response.put("success", true);
            response.put("message", "Erogazione completata e registrata");
            response.put("purchaseId", purchase.getId());
            response.put("beverageName", purchase.getBeverage().getName());
            response.put("price", purchase.getPrice());
            
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Errore durante il completamento: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Endpoint POST: /api/distributor/{id}/dispense (DEPRECATO - usa verify + complete)
     * Eroga una bevanda, decrementa credito e rifornimenti
     */
    @PostMapping("/{id}/dispense")
    public ResponseEntity<Map<String, Object>> dispenseBeverage(
            @PathVariable String id,
            @RequestParam String customerId,
            @RequestParam Long beverageId,
            @RequestParam(defaultValue = "0") Integer sugarAmount) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Processa l'acquisto
            Purchase purchase = purchaseService.completePurchase(customerId, beverageId, id, sugarAmount);
            
            response.put("success", true);
            response.put("message", "Erogazione completata con successo");
            response.put("purchaseId", purchase.getId());
            response.put("beverageName", purchase.getBeverage().getName());
            response.put("price", purchase.getPrice());
            response.put("dispensingTime", purchase.getBeverage().getDispensingTime());
            
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Errore durante l'erogazione: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // ==================== METODI DI INTEGRAZIONE CON JAKARTA EE ====================
    
    /**
     * Registra un distributore nel servizio di monitoraggio JakartaEE
     */
    private void registerInMonitoringService(String distributorId, String location, 
                                            Double latitude, Double longitude) {
        try {
            // Costruisci l'URL con i parametri query
            StringBuilder urlBuilder = new StringBuilder(MONITORING_SERVICE_URL + "/distributors/register");
            urlBuilder.append("?distributorId=").append(distributorId);
            urlBuilder.append("&location=").append(java.net.URLEncoder.encode(location, "UTF-8"));
            
            if (latitude != null) {
                urlBuilder.append("&latitude=").append(latitude);
            }
            if (longitude != null) {
                urlBuilder.append("&longitude=").append(longitude);
            }
            
            String url = urlBuilder.toString();
            
            // POST senza body (parametri nell'URL)
            restTemplate.postForObject(url, null, Map.class);
            
            System.out.println("Distributore " + distributorId + " registrato nel servizio di monitoraggio");
            
        } catch (Exception e) {
            // Log l'errore ma non bloccare la creazione del distributore
            System.err.println("Errore durante la registrazione nel servizio di monitoraggio: " + e.getMessage());
        }
    }
    
    /**
     * Rimuove un distributore dal servizio di monitoraggio JakartaEE
     */
    private void removeFromMonitoringService(String distributorId) {
        try {
            String url = MONITORING_SERVICE_URL + "/distributors/remove/" + distributorId;
            
            restTemplate.delete(url);
            
            System.out.println("Distributore " + distributorId + " rimosso dal servizio di monitoraggio");
            
        } catch (Exception e) {
            // Log l'errore ma non bloccare l'eliminazione
            System.err.println("Errore durante la rimozione dal servizio di monitoraggio: " + e.getMessage());
        }
    }
    
    // TODO: non serve qui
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
