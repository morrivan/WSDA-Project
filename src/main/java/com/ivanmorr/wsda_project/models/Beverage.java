package com.ivanmorr.wsda_project.models;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;

@Entity
@Table(name = "beverages")
public class Beverage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String icon;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "dispensing_time")
    private Integer dispensingTime = 8000; // millisecondi

    // Costruttori
    public Beverage() {
    }

    public Beverage(Long id, String name, String icon, BigDecimal price) {
        this.id = id;
        this.name = name;
        this.icon = icon;
        this.price = price;
    }

    // metodi getter e setter
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getIcon() {
        return icon;
    }

    public void setIcon(String icon) {
        this.icon = icon;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Integer getDispensingTime() {
        return dispensingTime;
    }

    public void setDispensingTime(Integer dispensingTime) {
        this.dispensingTime = dispensingTime;
    }

}
