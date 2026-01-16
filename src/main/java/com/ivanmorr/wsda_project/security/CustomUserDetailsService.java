package com.ivanmorr.wsda_project.security;

import com.ivanmorr.wsda_project.models.Customer;
import com.ivanmorr.wsda_project.models.Manager;
import com.ivanmorr.wsda_project.models.Technician;
import com.ivanmorr.wsda_project.repositories.CustomerRepository;
import com.ivanmorr.wsda_project.repositories.ManagerRepository;
import com.ivanmorr.wsda_project.repositories.TechnicianRepository;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * Servizio personalizzato per caricare i dettagli utente da tutte le tabelle del sistema.
 * Spring Security utilizza questo servizio durante il processo di autenticazione.
 * 
 * La ricerca avviene in ordine: Manager -> Technician -> Customer
 */
@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final ManagerRepository managerRepository;
    private final TechnicianRepository technicianRepository;
    private final CustomerRepository customerRepository;

    public CustomUserDetailsService(
            ManagerRepository managerRepository,
            TechnicianRepository technicianRepository,
            CustomerRepository customerRepository) {
        this.managerRepository = managerRepository;
        this.technicianRepository = technicianRepository;
        this.customerRepository = customerRepository;
    }

    // unico metodo da implementare (esteso da UserDetailsService)
    // Spring Security chiama questo metodo passando l'username inserito nel form di login (ovvero l'email)
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        // Prima cerca tra i Manager
        Optional<Manager> manager = managerRepository.findByEmail(email);
        if (manager.isPresent()) {
            return new CustomUserDetails(manager.get());
        }

        // Poi cerca tra i Technician
        Optional<Technician> technician = technicianRepository.findByEmail(email);
        if (technician.isPresent()) {
            return new CustomUserDetails(technician.get());
        }

        // Infine cerca tra i Customer
        Optional<Customer> customer = customerRepository.findByEmail(email);
        if (customer.isPresent()) {
            return new CustomUserDetails(customer.get());
        }

        // Utente non trovato in nessuna tabella
        throw new UsernameNotFoundException("Utente non trovato con email: " + email);
    }
}
