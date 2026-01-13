package com.ivanmorr.wsda_project.services;

import com.ivanmorr.wsda_project.models.*;
import com.ivanmorr.wsda_project.repositories.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class PurchaseService {

    private final PurchaseRepository purchaseRepository;
    private final CustomerRepository customerRepository;
    private final BeverageRepository beverageRepository;
    private final DistributorRepository distributorRepository;
    private final BeverageSupplyRequirementRepository beverageSupplyRequirementRepository;
    private final DistributorSupplyRepository distributorSupplyRepository;

    public PurchaseService(PurchaseRepository purchaseRepository,
            CustomerRepository customerRepository,
            BeverageRepository beverageRepository,
            DistributorRepository distributorRepository,
            BeverageSupplyRequirementRepository beverageSupplyRequirementRepository,
            DistributorSupplyRepository distributorSupplyRepository) {
        this.purchaseRepository = purchaseRepository;
        this.customerRepository = customerRepository;
        this.beverageRepository = beverageRepository;
        this.distributorRepository = distributorRepository;
        this.beverageSupplyRequirementRepository = beverageSupplyRequirementRepository;
        this.distributorSupplyRepository = distributorSupplyRepository;
    }

    /**
     * Verifica la fattibilità di un acquisto senza modificare i dati
     * - Verifica che cliente, bevanda e distributore esistano
     * - Verifica che il distributore sia attivo
     * - Verifica che il cliente sia connesso a questo distributore
     * - Verifica che il cliente abbia credito sufficiente
     * - Verifica che ci siano rifornimenti sufficienti
     * 
     * @return Map con le informazioni necessarie per completare l'acquisto
     */
    public Map<String, Object> verifyPurchase(String customerId, Long beverageId, String distributorId,
            Integer sugarAmount) {
        // Verifica cliente
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new IllegalArgumentException("Cliente non trovato"));

        // Verifica bevanda
        Beverage beverage = beverageRepository.findById(beverageId)
                .orElseThrow(() -> new IllegalArgumentException("Bevanda non trovata"));

        // Verifica distributore
        Distributor distributor = distributorRepository.findById(distributorId)
                .orElseThrow(() -> new IllegalArgumentException("Distributore non trovato"));

        // VERIFICA STATO: Il distributore deve essere attivo
        if (distributor.getStatus() != com.ivanmorr.wsda_project.enums.DistributorStatus.ACTIVE) {
            throw new IllegalArgumentException(
                    "Distributore non disponibile. Stato attuale: " + distributor.getStatus().getDisplayName());
        }

        // VERIFICA CONNESSIONE: Il cliente deve essere connesso a questo distributore
        if (customer.getConnectedDistributor() == null) {
            throw new IllegalArgumentException("Utente non connesso ad alcun distributore");
        }
        if (!customer.getConnectedDistributor().getId().equals(distributorId)) {
            throw new IllegalArgumentException("Utente connesso ad un altro distributore");
        }

        // Verifica credito sufficiente
        if (customer.getCredito().compareTo(beverage.getPrice()) < 0) {
            throw new IllegalArgumentException("Credito insufficiente");
        }

        // Recupera i rifornimenti necessari per questa bevanda
        List<BeverageSupplyRequirement> requirements = beverageSupplyRequirementRepository.findByBeverageId(beverageId);

        // Verifica i rifornimenti (SENZA modificarli)
        for (BeverageSupplyRequirement requirement : requirements) {
            DistributorSupply supply = distributorSupplyRepository
                    .findByDistributorIdAndSupplyTypeId(distributorId, requirement.getSupplyType().getId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Rifornimento " + requirement.getSupplyType().getName()
                                    + " non trovato per questo distributore"));

            // Verifica che ci sia abbastanza rifornimento
            int newLevel = supply.getLevel() - requirement.getQuantityToReduce();
            if (newLevel < 0) {
                throw new IllegalArgumentException(
                        "Rifornimento " + requirement.getSupplyType().getName() + " insufficiente");
            }
        }

        // Verifica zucchero se richiesto
        if (sugarAmount != null && sugarAmount > 0) {
            DistributorSupply sugarSupply = distributor.getSupplies().stream()
                    .filter(s -> s.getSupplyType().getName().equalsIgnoreCase("Zucchero") ||
                            s.getSupplyType().getName().equalsIgnoreCase("Sugar"))
                    .findFirst()
                    .orElseThrow(() -> new IllegalArgumentException("Rifornimento zucchero non trovato"));

            int sugarReduction = sugarAmount;
            int newSugarLevel = sugarSupply.getLevel() - sugarReduction;

            if (newSugarLevel < 0) {
                throw new IllegalArgumentException("Rifornimento zucchero insufficiente");
            }
        }

        // Tutto OK, ritorna le informazioni
        Map<String, Object> result = new HashMap<>();
        result.put("beverageName", beverage.getName());
        result.put("price", beverage.getPrice());
        result.put("dispensingTime", beverage.getDispensingTime());
        return result;
    }

    /**
     * Completa un acquisto di una bevanda DOPO l'erogazione fisica
     * - Verifica che il distributore sia attivo
     * - Verifica che il cliente sia connesso a questo distributore
     * - Decrementa il credito del cliente
     * - Decrementa i rifornimenti del distributore
     * - Salva l'acquisto nel database
     */
    @Transactional
    public Purchase completePurchase(String customerId, Long beverageId, String distributorId, Integer sugarAmount) {
        // Verifica cliente
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new IllegalArgumentException("Cliente non trovato"));

        // Verifica bevanda
        Beverage beverage = beverageRepository.findById(beverageId)
                .orElseThrow(() -> new IllegalArgumentException("Bevanda non trovata"));

        // Verifica distributore
        Distributor distributor = distributorRepository.findById(distributorId)
                .orElseThrow(() -> new IllegalArgumentException("Distributore non trovato"));

        // VERIFICA STATO: Il distributore deve essere attivo
        if (distributor.getStatus() != com.ivanmorr.wsda_project.enums.DistributorStatus.ACTIVE) {
            throw new IllegalArgumentException(
                    "Distributore non disponibile. Stato attuale: " + distributor.getStatus().getDisplayName());
        }

        // VERIFICA CONNESSIONE: Il cliente deve essere connesso a questo distributore
        if (customer.getConnectedDistributor() == null) {
            throw new IllegalArgumentException("Utente non connesso ad alcun distributore");
        }
        if (!customer.getConnectedDistributor().getId().equals(distributorId)) {
            throw new IllegalArgumentException("Utente connesso ad un altro distributore");
        }

        // Verifica credito sufficiente
        if (customer.getCredito().compareTo(beverage.getPrice()) < 0) {
            throw new IllegalArgumentException("Credito insufficiente");
        }

        // Recupera i rifornimenti necessari per questa bevanda
        List<BeverageSupplyRequirement> requirements = beverageSupplyRequirementRepository.findByBeverageId(beverageId);

        // Verifica e decrementa i rifornimenti
        for (BeverageSupplyRequirement requirement : requirements) {
            DistributorSupply supply = distributorSupplyRepository
                    .findByDistributorIdAndSupplyTypeId(distributorId, requirement.getSupplyType().getId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Rifornimento " + requirement.getSupplyType().getName()
                                    + " non trovato per questo distributore"));

            // Verifica che ci sia abbastanza rifornimento
            int newLevel = supply.getLevel() - requirement.getQuantityToReduce();
            if (newLevel < 0) {
                throw new IllegalArgumentException(
                        "Rifornimento " + requirement.getSupplyType().getName() + " insufficiente");
            }

            // Decrementa il livello
            supply.setLevel(newLevel);
            distributorSupplyRepository.save(supply);
        }

        // Gestisce lo zucchero se richiesto
        if (sugarAmount != null && sugarAmount > 0) {
            // Cerca il rifornimento zucchero del distributore
            DistributorSupply sugarSupply = distributor.getSupplies().stream()
                    .filter(s -> s.getSupplyType().getName().equalsIgnoreCase("Zucchero") ||
                            s.getSupplyType().getName().equalsIgnoreCase("Sugar"))
                    .findFirst()
                    .orElseThrow(() -> new IllegalArgumentException("Rifornimento zucchero non trovato"));

            // Ogni bustina di zucchero riduce del 1% (puoi modificare questo valore)
            int sugarReduction = sugarAmount; // 1 bustina = 1%
            int newSugarLevel = sugarSupply.getLevel() - sugarReduction;

            if (newSugarLevel < 0) {
                throw new IllegalArgumentException("Rifornimento zucchero insufficiente");
            }

            sugarSupply.setLevel(newSugarLevel);
            distributorSupplyRepository.save(sugarSupply);
        }

        // Decrementa il credito del cliente
        BigDecimal newCredito = customer.getCredito().subtract(beverage.getPrice());
        customer.setCredito(newCredito);
        customerRepository.save(customer);

        // Crea e salva l'acquisto
        Purchase purchase = new Purchase(customer, beverage, distributor, beverage.getPrice(), sugarAmount);
        return purchaseRepository.save(purchase);
    }
}
