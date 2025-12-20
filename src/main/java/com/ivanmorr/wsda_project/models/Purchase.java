package com.ivanmorr.wsda_project.models;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// modello per lo storico degli acquisti
@Entity
@Table(name = "purchases")
public class Purchase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne
    @JoinColumn(name = "beverage_id", nullable = false)
    private Beverage beverage;

    @ManyToOne
    @JoinColumn(name = "distributor_id", nullable = false)
    private Distributor distributor;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(nullable = false)
    private Integer sugarAmount;

    // Costruttori
    public Purchase() {}

    public Purchase(Customer customer, Beverage beverage, Distributor distributor,
                    BigDecimal price, Integer sugarAmount) {
        this.customer = customer;
        this.beverage = beverage;
        this.distributor = distributor;
        this.price = price;
        this.sugarAmount = sugarAmount;
        this.timestamp = LocalDateTime.now();
    }

    // Metodi getter e setter
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Customer getCustomer() {
        return customer;
    }

    public void setCustomer(Customer customer) {
        this.customer = customer;
    }

    public Beverage getBeverage() {
        return beverage;
    }

    public void setBeverage(Beverage beverage) {
        this.beverage = beverage;
    }

    public Distributor getDistributor() {
        return distributor;
    }

    public void setDistributor(Distributor distributor) {
        this.distributor = distributor;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Integer getSugarAmount() {
        return sugarAmount;
    }

    public void setSugarAmount(Integer sugarAmount) {
        this.sugarAmount = sugarAmount;
    }

}
