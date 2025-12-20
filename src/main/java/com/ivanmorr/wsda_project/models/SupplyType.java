package com.ivanmorr.wsda_project.models;

import jakarta.persistence.*;

@Entity
@Table(name = "supplies")
public class SupplyType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String icon;

    // Costruttori, getter e setter
    public SupplyType() {}

    public SupplyType(String name, String icon, Integer level) {
        this.name = name;
        this.icon = icon;
    }

    // Metodi getter e setter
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
}
