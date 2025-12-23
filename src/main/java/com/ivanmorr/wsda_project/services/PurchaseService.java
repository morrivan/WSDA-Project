package com.ivanmorr.wsda_project.services;

import com.ivanmorr.wsda_project.models.*;
import com.ivanmorr.wsda_project.repositories.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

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
     * Effettua un acquisto di una bevanda
     * - Verifica che cliente, bevanda e distributore esistano
     * - Verifica che il cliente abbia credito sufficiente
     * - Verifica che ci siano rifornimenti sufficienti
     * - Decrementa il credito del cliente
     * - Decrementa i rifornimenti del distributore
     * - Salva l'acquisto
     */
    @Transactional
    public Purchase processPurchase(String customerId, Long beverageId, String distributorId, Integer sugarAmount) {
        // Verifica cliente
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new IllegalArgumentException("Cliente non trovato"));

        // Verifica bevanda
        Beverage beverage = beverageRepository.findById(beverageId)
                .orElseThrow(() -> new IllegalArgumentException("Bevanda non trovata"));

        // Verifica distributore
        Distributor distributor = distributorRepository.findById(distributorId)
                .orElseThrow(() -> new IllegalArgumentException("Distributore non trovato"));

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
                            "Rifornimento " + requirement.getSupplyType().getName() + " non trovato per questo distributore"));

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
