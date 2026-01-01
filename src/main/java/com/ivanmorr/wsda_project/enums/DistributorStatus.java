package com.ivanmorr.wsda_project.enums;

// enum per gestire gli stati del distributore.
// Permette solo questi stati
public enum DistributorStatus {
    ACTIVE("Attivo"),
    INACTIVE("Inattivo"),
    SUSPENDED("In Manutenzione"),
    FAULT("Guasto");

    private final String displayName;

    DistributorStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
