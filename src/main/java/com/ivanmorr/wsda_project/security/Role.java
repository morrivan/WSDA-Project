package com.ivanmorr.wsda_project.security;


// Enumerazione che definisce i ruoli degli utenti nel sistema.
// Ogni ruolo corrisponde a una tipologia di utenza con permessi specifici.

public enum Role {
    
    CUSTOMER("ROLE_CUSTOMER"),
    TECHNICIAN("ROLE_TECHNICIAN"),
    MANAGER("ROLE_MANAGER");

    private final String authority;

    Role(String authority) {
        this.authority = authority;
    }


// Restituisce l'authority Spring Security associata al ruolo.
// Il prefisso "ROLE_" è richiesto da Spring Security per le autorizzazioni.
    public String getAuthority() {
        return authority;
    }
}
