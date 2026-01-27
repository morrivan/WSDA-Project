package com.ivanmorr.wsda_project.controllers;

import jakarta.servlet.RequestDispatcher;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.boot.web.servlet.error.ErrorController;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

// controller per gestire gli errori
@Controller
public class CustomErrorController implements ErrorController {

    @RequestMapping("/error")
    public String handleError(HttpServletRequest request) {
        // RequestDispatcher.ERROR_STATUS_CODE: si tratta di una costante che contiene il nome dell'attributo
        // della request dove viene memorizzato il codice di stato HTTP quando si verifica un errore
        Object status = request.getAttribute(RequestDispatcher.ERROR_STATUS_CODE);

        if (status != null) {
            int statusCode = Integer.parseInt(status.toString());
            
            // Reindirizza alla pagina di errore statica con il codice di stato
            return "redirect:/error.html?status=" + statusCode;
        }

        return "redirect:/error.html";
    }
}
