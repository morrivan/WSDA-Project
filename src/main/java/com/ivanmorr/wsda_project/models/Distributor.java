package com.ivanmorr.wsda_project.models;

import com.ivanmorr.wsda_project.enums.DistributorStatus;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "distributors")
public class Distributor {

    @Id
    @Column(length = 10)
    private String id; // es: D001, D002, ecc..

    @Column(nullable = false)
    private String location;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DistributorStatus status = DistributorStatus.ACTIVE;

    @Column(name = "last_connection")
    private LocalDateTime lastConnection;

    // cascade definisce quali operazioni si propagano automaticamente
    // dall'entità padre alle entità figlie nelle relazioni JPA.
    @OneToMany(mappedBy = "distributor", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DistributorSupply> supplies = new ArrayList<>();

    @OneToMany(mappedBy = "distributor", cascade = CascadeType.ALL)
    private List<Fault> faults = new ArrayList<>();

    // Costruttori
    public Distributor() {
    }

    public Distributor(String id, String location) {
        this.id = id;
        this.location = location;
    }

    // Metodi getter e setter
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public DistributorStatus getStatus() {
        return status;
    }

    public void setStatus(DistributorStatus status) {
        this.status = status;
    }

    public LocalDateTime getLastConnection() {
        return lastConnection;
    }

    public void setLastConnection(LocalDateTime lastConnection) {
        this.lastConnection = lastConnection;
    }

    public List<DistributorSupply> getSupplies() {
        return supplies;
    }

    public void setSupplies(List<DistributorSupply> supplies) {
        this.supplies = supplies;
    }

    public List<Fault> getFaults() {
        return faults;
    }

    public void setFaults(List<Fault> faults) {
        this.faults = faults;
    }

}
