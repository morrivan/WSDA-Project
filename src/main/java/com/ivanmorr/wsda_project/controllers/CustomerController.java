package com.ivanmorr.wsda_project.controllers;

import com.ivanmorr.wsda_project.models.Customer;
import com.ivanmorr.wsda_project.services.CustomerService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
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
     * Endpoint POST: /api/customer/login
     * Login del cliente (verifica email e password)
     * Restituisce JSON con esito
     */
    @PostMapping(value = "/login", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> login(@RequestParam String email, 
                                   @RequestParam String password,
                                   HttpSession session) {
        
        Optional<Customer> customer = customerService.login(email, password);
        
        if (customer.isEmpty()) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Email o password non corretti");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }
        
        // Salva l'ID del cliente in sessione
        session.setAttribute("customerId", customer.get().getId());
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Login effettuato con successo");
        response.put("customerId", customer.get().getId());
        
        return ResponseEntity.ok(response);
    }
    
    /**
     * Endpoint GET: /api/customer/data
     * Restituisce i dati del cliente loggato in formato XML
     */
    @GetMapping(value = "/data", produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<String> getCustomerData(HttpSession session) {
        String customerId = (String) session.getAttribute("customerId");

        System.out.println("Customer ID: " + customerId);
        
        if (customerId == null) {
            // Nessun cliente loggato - risposta XML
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
        
        Optional<Customer> customer = customerService.findById(customerId);
        
        if (customer.isEmpty()) {
            // Cliente non trovato - risposta XML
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
        
        // Cliente trovato - risposta XML
        Customer user = customer.get();
        String connectedDistributor = (user.getConnectedDistributor() != null) 
            ? user.getConnectedDistributor().getId() 
            : "---";
            
        String xml = String.format("""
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
            connectedDistributor
        );
        
        return ResponseEntity.ok()
                .header("Content-Type", "application/xml; charset=UTF-8")
                .body(xml);
    }
    
    /**
     * Endpoint POST: /api/customer/register
     * Registrazione nuovo cliente
     */
    // ! inizio commento
    // @PostMapping(value = "/register", produces = MediaType.APPLICATION_JSON_VALUE)
    // @ResponseBody
    // public ResponseEntity<?> register(@RequestParam String name,
    //                                  @RequestParam String surname,
    //                                  @RequestParam String email,
    //                                  @RequestParam String password,
    //                                  HttpSession session) {
    //     try {
    //         Customer customer = customerService.register(name, surname, email, password);
            
    //         // Effettua il login automatico
    //         session.setAttribute("customerId", customer.getCardId());
            
    //         Map<String, Object> response = new HashMap<>();
    //         response.put("success", true);
    //         response.put("message", "Registrazione effettuata con successo");
    //         response.put("customerId", customer.getCardId());
            
    //         return ResponseEntity.ok(response);
            
    //     } catch (IllegalArgumentException e) {
    //         Map<String, Object> error = new HashMap<>();
    //         error.put("success", false);
    //         error.put("message", e.getMessage());
    //         return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    //     }
    // }
    
    // /**
    //  * Endpoint POST: /api/customer/connect/{distributorId}
    //  * Connessione a un distributore
    //  */
    // @PostMapping(value = "/connect/{distributorId}", produces = MediaType.APPLICATION_JSON_VALUE)
    // @ResponseBody
    // public ResponseEntity<?> connectToDistributor(@PathVariable String distributorId,
    //                                               HttpSession session) {
    //     String customerId = (String) session.getAttribute("customerId");
        
    //     if (customerId == null) {
    //         Map<String, Object> error = new HashMap<>();
    //         error.put("success", false);
    //         error.put("message", "Utente non autenticato");
    //         return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
    //     }
        
    //     Optional<Customer> customer = customerService.findByCardId(customerId);
        
    //     if (customer.isEmpty()) {
    //         Map<String, Object> error = new HashMap<>();
    //         error.put("success", false);
    //         error.put("message", "Cliente non trovato");
    //         return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    //     }
        
    //     try {
    //         customerService.connectToDistributor(customer.get(), distributorId);
            
    //         Map<String, Object> response = new HashMap<>();
    //         response.put("success", true);
    //         response.put("message", "Connesso al distributore " + distributorId);
    //         response.put("distributorId", distributorId);
            
    //         return ResponseEntity.ok(response);
            
    //     } catch (IllegalArgumentException e) {
    //         Map<String, Object> error = new HashMap<>();
    //         error.put("success", false);
    //         error.put("message", e.getMessage());
    //         return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    //     }
    // }
    
    // /**
    //  * Endpoint POST: /api/customer/disconnect
    //  * Disconnessione dal distributore
    //  */
    // @PostMapping(value = "/disconnect", produces = MediaType.APPLICATION_JSON_VALUE)
    // @ResponseBody
    // public ResponseEntity<?> disconnect(HttpSession session) {
    //     String customerId = (String) session.getAttribute("customerId");
        
    //     if (customerId == null) {
    //         Map<String, Object> error = new HashMap<>();
    //         error.put("success", false);
    //         error.put("message", "Utente non autenticato");
    //         return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
    //     }
        
    //     Optional<Customer> customer = customerService.findByCardId(customerId);
        
    //     if (customer.isEmpty()) {
    //         Map<String, Object> error = new HashMap<>();
    //         error.put("success", false);
    //         error.put("message", "Cliente non trovato");
    //         return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    //     }
        
    //     customerService.disconnect(customer.get());
        
    //     Map<String, Object> response = new HashMap<>();
    //     response.put("success", true);
    //     response.put("message", "Disconnesso dal distributore");
        
    //     return ResponseEntity.ok(response);
    // }
    
    // /**
    //  * Endpoint POST: /api/customer/recharge
    //  * Ricarica credito
    //  */
    // @PostMapping(value = "/recharge", produces = MediaType.APPLICATION_JSON_VALUE)
    // @ResponseBody
    // public ResponseEntity<?> rechargeCredit(@RequestParam BigDecimal amount,
    //                                        HttpSession session) {
    //     String customerId = (String) session.getAttribute("customerId");
        
    //     if (customerId == null) {
    //         Map<String, Object> error = new HashMap<>();
    //         error.put("success", false);
    //         error.put("message", "Utente non autenticato");
    //         return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
    //     }
        
    //     Optional<Customer> customer = customerService.findByCardId(customerId);
        
    //     if (customer.isEmpty()) {
    //         Map<String, Object> error = new HashMap<>();
    //         error.put("success", false);
    //         error.put("message", "Cliente non trovato");
    //         return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    //     }
        
    //     try {
    //         customerService.rechargeCredit(customer.get(), amount);
            
    //         // Ricarica i dati aggiornati
    //         Customer updatedCustomer = customerService.findByCardId(customerId).get();
            
    //         Map<String, Object> response = new HashMap<>();
    //         response.put("success", true);
    //         response.put("message", "Ricarica effettuata con successo");
    //         response.put("amount", amount);
    //         response.put("newCredit", updatedCustomer.getCredito());
            
    //         return ResponseEntity.ok(response);
            
    //     } catch (IllegalArgumentException e) {
    //         Map<String, Object> error = new HashMap<>();
    //         error.put("success", false);
    //         error.put("message", e.getMessage());
    //         return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    //     }
    // }
    
    // /**
    //  * Endpoint POST: /api/customer/logout
    //  * Logout del cliente
    //  */
    // @PostMapping(value = "/logout", produces = MediaType.APPLICATION_JSON_VALUE)
    // @ResponseBody
    // public ResponseEntity<?> logout(HttpSession session) {
    //     session.invalidate();
        
    //     Map<String, Object> response = new HashMap<>();
    //     response.put("success", true);
    //     response.put("message", "Logout effettuato con successo");
        
    //     return ResponseEntity.ok(response);
    // }
    // ! fine commento
}
