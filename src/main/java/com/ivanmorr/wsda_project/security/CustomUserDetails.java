package com.ivanmorr.wsda_project.security;

import com.ivanmorr.wsda_project.models.Customer;
import com.ivanmorr.wsda_project.models.Manager;
import com.ivanmorr.wsda_project.models.Technician;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;

/**
 * Implementazione di UserDetails che unifica le tre tipologie di utenti del sistema.
 * Fornisce un'interfaccia unificata per Spring Security.
 */
public class CustomUserDetails implements UserDetails {

    // attributi che ha ogni utente
    private final String id;
    private final String email;
    private final String password;
    private final String name;
    private final String surname;
    private final Role role;

    // Costruttore per Manager
    public CustomUserDetails(Manager manager) {
        this.id = String.valueOf(manager.getId());
        this.email = manager.getEmail();
        this.password = manager.getPassword();
        this.name = manager.getName();
        this.surname = manager.getSurname();
        this.role = Role.MANAGER;
    }

    // Costruttore per Technician
    public CustomUserDetails(Technician technician) {
        this.id = technician.getId();
        this.email = technician.getEmail();
        this.password = technician.getPassword();
        this.name = technician.getName();
        this.surname = technician.getSurname();
        this.role = Role.TECHNICIAN;
    }

    // Costruttore per Customer
    public CustomUserDetails(Customer customer) {
        this.id = customer.getId();
        this.email = customer.getEmail();
        this.password = customer.getPassword();
        this.name = customer.getName();
        this.surname = customer.getSurname();
        this.role = Role.CUSTOMER;
    }

    // Ritorna il ruolo nel formato ROLE_MANAGER, ROLE_TECHNICIAN o ROLE_CUSTOMER
    // Spring Security usa questo per verificare hasRole("MANAGER") nelle regole di autorizzazione.
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return Collections.singletonList(new SimpleGrantedAuthority(role.getAuthority()));
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }

    // Metodi aggiuntivi per accedere ai dati dell'utente
    // si usano nel controller con @AuthenticationPrincipal

    public String getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public String getName() {
        return name;
    }

    public String getSurname() {
        return surname;
    }

    public Role getRole() {
        return role;
    }

    public String getFullName() {
        return name + " " + surname;
    }
}
