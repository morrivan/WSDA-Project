package com.ivanmorr.wsda_project.models;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

@Entity
@Table(name = "distributor_supplies", uniqueConstraints = @UniqueConstraint(columnNames = { "distributor_id",
        "supply_type_id" }))
public class DistributorSupply {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "distributor_id", nullable = false)
    private Distributor distributor;

    @ManyToOne
    @JoinColumn(name = "supply_type_id", nullable = false)
    private SupplyType supplyType;

    @Min(0)
    @Max(100)
    @Column(nullable = false)
    private Integer level; // Percentuale 0-100

    // Costruttori
    public DistributorSupply() {
    }

    public DistributorSupply(Distributor distributor, SupplyType supplyType, Integer level) {
        this.distributor = distributor;
        this.supplyType = supplyType;
        this.level = level;
    }

    // metodi getter e setter
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Distributor getDistributor() {
        return distributor;
    }

    public void setDistributor(Distributor distributor) {
        this.distributor = distributor;
    }

    public SupplyType getSupplyType() {
        return supplyType;
    }

    public void setSupplyType(SupplyType supplyType) {
        this.supplyType = supplyType;
    }

    public Integer getLevel() {
        return level;
    }

    public void setLevel(Integer level) {
        this.level = level;
    }

}
