package com.ivanmorr.wsda_project.controllers;

import com.ivanmorr.wsda_project.models.Customer;
import com.ivanmorr.wsda_project.security.CustomUserDetails;
import com.ivanmorr.wsda_project.services.CustomerService;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/customer")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    /**
     * Endpoint GET: /api/customer/check-session
     * Verifica se c'è un cliente autenticato (usato dal frontend)
     */
    @GetMapping("/check-session")
    public ResponseEntity<Map<String, Object>> checkSession(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Map<String, Object> response = new HashMap<>();

        if (userDetails != null) {
            response.put("authenticated", true);
            response.put("customerId", userDetails.getId());
            response.put("name", userDetails.getName());
            response.put("surname", userDetails.getSurname());
            response.put("email", userDetails.getEmail());
        } else {
            response.put("authenticated", false);
        }

        return ResponseEntity.ok(response);
    }

    /**
     * Endpoint GET: /api/customer/data
     * restituisce i dati del cliente loggato in formato XML
     */
    @GetMapping(value = "/data", produces = MediaType.APPLICATION_XML_VALUE)
    // Con @AuthenticationPrincipal otteniamo i dati dell'utente autenticato (in automatico con spring security)
    public ResponseEntity<String> getCustomerData(@AuthenticationPrincipal CustomUserDetails userDetails) {
        
        if (userDetails == null) {
            String xml = """
                    <?xml version="1.0" encoding="UTF-8"?>
                    <userResponse success="false"
                                  xmlns="http://www.coffeesystem.unipa.it/customers"
                                  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                                  xsi:schemaLocation="http://www.coffeesystem.unipa.it/customers customer_schema.xsd">
                      <message>Utente non autenticato</message>
                    </userResponse>
                    """;

            return ResponseEntity.ok()
                    .header("Content-Type", "application/xml; charset=UTF-8")
                    .body(xml);
        }

        String customerId = userDetails.getId();
        Optional<Customer> customer = customerService.findById(customerId);

        if (customer.isEmpty()) {
            // Cliente non trovato
            String xml = """
                    <?xml version="1.0" encoding="UTF-8"?>
                    <userResponse success="false"
                                  xmlns="http://www.coffeesystem.unipa.it/customers"
                                  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                                  xsi:schemaLocation="http://www.coffeesystem.unipa.it/customers customer_schema.xsd">
                      <message>Cliente non trovato</message>
                    </userResponse>
                    """;

            return ResponseEntity.ok()
                    .header("Content-Type", "application/xml; charset=UTF-8")
                    .body(xml);
        }

        // Cliente trovato
        Customer user = customer.get();
        String connectedDistributor = (user.getConnectedDistributor() != null)
                ? user.getConnectedDistributor().getId()
                : "---";

        String xml = String.format(Locale.US, """
                <?xml version="1.0" encoding="UTF-8"?>
                <userResponse success="true"
                              xmlns="http://www.coffeesystem.unipa.it/customers"
                              xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                              xsi:schemaLocation="http://www.coffeesystem.unipa.it/customers customer_schema.xsd">
                  <user id="%s">
                    <name>%s</name>
                    <surname>%s</surname>
                    <email>%s</email>
                    <credito>%.2f</credito>
                    <connectedDistributor>%s</connectedDistributor>
                  </user>
                </userResponse>
                """,
                user.getId(),
                user.getName(),
                user.getSurname(),
                user.getEmail(),
                user.getCredito(),
                connectedDistributor);

        return ResponseEntity.ok()
                .header("Content-Type", "application/xml; charset=UTF-8")
                .body(xml);
    }

    /**
     * Endpoint POST: /api/customer/register
     * registrazione nuovo cliente (accessibile senza autenticazione)
     */
    @PostMapping(value = "/register", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> register(@RequestParam String name,
            @RequestParam String surname,
            @RequestParam String email,
            @RequestParam String password) {
        try {
            Customer customer = customerService.register(name, surname, email, password);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Registrazione effettuata con successo. Effettua il login.");
            response.put("customerId", customer.getId());

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    /**
     * Endpoint POST: /api/customer/connect/{distributorId}
     * connessione a un distributore
     */
    @PostMapping(value = "/connect/{distributorId}", produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public ResponseEntity<?> connectToDistributor(@PathVariable String distributorId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        String customerId = userDetails.getId();

        Optional<Customer> customer = customerService.findById(customerId);

        if (customer.isEmpty()) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Cliente non trovato");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }

        try {
            customerService.connectToDistributor(customer.get(), distributorId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Connesso al distributore " + distributorId);
            response.put("distributorId", distributorId);

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    /**
     * Endpoint POST: /api/customer/disconnect
     * disconnessione dal distributore
     */
    @PostMapping(value = "/disconnect", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> disconnect(@AuthenticationPrincipal CustomUserDetails userDetails) {
        String customerId = userDetails.getId();

        Optional<Customer> customer = customerService.findById(customerId);

        if (customer.isEmpty()) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Cliente non trovato");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }

        customerService.disconnect(customer.get());

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Disconnesso dal distributore");

        return ResponseEntity.ok(response);
    }

    /**
     * Endpoint POST: /api/customer/recharge
     * ricarica credito
     */
    @PostMapping(value = "/recharge", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> rechargeCredit(@RequestParam BigDecimal amount,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        String customerId = userDetails.getId();

        Optional<Customer> customer = customerService.findById(customerId);

        if (customer.isEmpty()) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Cliente non trovato");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }

        try {
            customerService.rechargeCredit(customer.get(), amount);

            // dati aggiornati
            Customer updatedCustomer = customerService.findById(customerId).get();

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Ricarica effettuata con successo");
            response.put("amount", amount);
            response.put("newCredit", updatedCustomer.getCredito());

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
}
