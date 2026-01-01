package com.ivanmorr.wsda_project.models;

import jakarta.persistence.*;

/**
 * Rappresenta la quantità di rifornimento necessaria per erogare una bevanda
 * Esempio: per un caffè servono 10% di caffè, 5% di acqua, 3% di bicchieri
 */
@Entity
@Table(name = "beverage_supply_requirements")
public class BeverageSupplyRequirement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "beverage_id", nullable = false)
    private Beverage beverage;

    @ManyToOne
    @JoinColumn(name = "supply_type_id", nullable = false)
    private SupplyType supplyType;

    @Column(name = "quantity_to_reduce", nullable = false)
    private Integer quantityToReduce; // Percentuale da ridurre (0-100)

    // Costruttori
    public BeverageSupplyRequirement() {
    }

    public BeverageSupplyRequirement(Beverage beverage, SupplyType supplyType, Integer quantityToReduce) {
        this.beverage = beverage;
        this.supplyType = supplyType;
        this.quantityToReduce = quantityToReduce;
    }

    // Getter e setter
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Beverage getBeverage() {
        return beverage;
    }

    public void setBeverage(Beverage beverage) {
        this.beverage = beverage;
    }

    public SupplyType getSupplyType() {
        return supplyType;
    }

    public void setSupplyType(SupplyType supplyType) {
        this.supplyType = supplyType;
    }

    public Integer getQuantityToReduce() {
        return quantityToReduce;
    }

    public void setQuantityToReduce(Integer quantityToReduce) {
        this.quantityToReduce = quantityToReduce;
    }
}
