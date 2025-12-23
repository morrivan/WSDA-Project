package com.ivanmorr.wsda_project.controllers;

import com.ivanmorr.wsda_project.models.Manager;
import com.ivanmorr.wsda_project.services.ManagerService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/manager")
public class ManagerController {

    private final ManagerService managerService;

    public ManagerController(ManagerService managerService) {
        this.managerService = managerService;
    }

    /**
     * Login del gestore
     * POST /api/manager/login
     */
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @RequestParam String email,
            @RequestParam String password,
            HttpSession session) {
        
        Map<String, Object> response = new HashMap<>();
        
        Optional<Manager> manager = managerService.login(email, password);
        
        if (manager.isPresent()) {
            // Salva l'ID del gestore nella sessione
            session.setAttribute("managerId", manager.get().getId());
            
            response.put("success", true);
            response.put("message", "Login effettuato con successo");
            response.put("managerId", manager.get().getId());
            response.put("name", manager.get().getName());
            response.put("surname", manager.get().getSurname());
            
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "Credenziali non valide");
            
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
    }

    /**
     * Logout del gestore
     * POST /api/manager/logout
     */
    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout(HttpSession session) {
        Map<String, Object> response = new HashMap<>();
        
        session.removeAttribute("managerId");
        session.invalidate();
        
        response.put("success", true);
        response.put("message", "Logout effettuato con successo");
        
        return ResponseEntity.ok(response);
    }

    /**
     * Verifica se c'è un gestore autenticato
     * GET /api/manager/check-session
     */
    @GetMapping("/check-session")
    public ResponseEntity<Map<String, Object>> checkSession(HttpSession session) {
        Map<String, Object> response = new HashMap<>();
        
        Long managerId = (Long) session.getAttribute("managerId");
        
        if (managerId != null) {
            Optional<Manager> manager = managerService.findById(managerId);
            
            if (manager.isPresent()) {
                response.put("authenticated", true);
                response.put("managerId", manager.get().getId());
                response.put("name", manager.get().getName());
                response.put("surname", manager.get().getSurname());
                
                return ResponseEntity.ok(response);
            }
        }
        
        response.put("authenticated", false);
        
        return ResponseEntity.ok(response);
    }
}
