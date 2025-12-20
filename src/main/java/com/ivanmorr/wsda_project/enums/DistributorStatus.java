package com.ivanmorr.wsda_project.enums;

public enum DistributorStatus {
    ACTIVE("Attivo"),
    INACTIVE("Inattivo"),
    SUSPENDED("In Manutenzione"),
    FAULT("Guasto");

    private final String DisplayName;

    DistributorStatus(String displayName) {
        this.DisplayName = displayName;
    }

    public String getDisplayName() {
        return DisplayName;
    }
}
