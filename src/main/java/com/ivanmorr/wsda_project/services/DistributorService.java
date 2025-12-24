package com.ivanmorr.wsda_project.services;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ivanmorr.wsda_project.enums.DistributorStatus;
import com.ivanmorr.wsda_project.models.Customer;
import com.ivanmorr.wsda_project.models.Distributor;
import com.ivanmorr.wsda_project.models.DistributorSupply;
import com.ivanmorr.wsda_project.models.SupplyType;
import com.ivanmorr.wsda_project.repositories.CustomerRepository;
import com.ivanmorr.wsda_project.repositories.DistributorRepository;
import com.ivanmorr.wsda_project.repositories.PurchaseRepository;
import com.ivanmorr.wsda_project.repositories.SupplyTypeRepository;
import com.ivanmorr.wsda_project.utils.IdGenerator;

@Service
public class DistributorService {

    private final DistributorRepository distributorRepository;
    private final CustomerRepository customerRepository;
    private final SupplyTypeRepository supplyTypeRepository;
    private final PurchaseRepository purchaseRepository;
    private final IdGenerator idGenerator;

    public DistributorService(DistributorRepository distributorRepository, 
                             CustomerRepository customerRepository,
                             SupplyTypeRepository supplyTypeRepository,
                             PurchaseRepository purchaseRepository,
                             IdGenerator idGenerator) {
        this.distributorRepository = distributorRepository;
        this.customerRepository = customerRepository;
        this.supplyTypeRepository = supplyTypeRepository;
        this.purchaseRepository = purchaseRepository;
        this.idGenerator = idGenerator;
    }

    // Metodi

    // Trova un distributore avendo l'id
    public Optional<Distributor> findDistributorById(String id) {
        return distributorRepository.findById(id);
    }

    // Trova l'utente connesso a un distributore specifico
    public Optional<Customer> findConnectedUser(String distributorId) {
        Optional<Distributor> distributor = distributorRepository.findById(distributorId);

        if (distributor.isEmpty()) {
            return Optional.empty();
        }

        return customerRepository.findByConnectedDistributor(distributor.get());
    }

    /**
     * Crea un nuovo distributore con ID auto-generato e inizializza tutti i rifornimenti a 100%
     * Nota: latitude e longitude NON vengono salvati nel DB di Spring Boot,
     * servono solo per la registrazione nel servizio di monitoraggio JakartaEE
     */
    @Transactional
    public Distributor createDistributor(String location, Double latitude, Double longitude) {
        // Genera un nuovo ID per il distributore
        String newId = idGenerator.generateNextId("distributors", "D", "id");
        
        // Crea il distributore (senza lat/lon - quelli vanno solo al servizio di monitoraggio)
        Distributor distributor = new Distributor();
        distributor.setId(newId);
        distributor.setLocation(location);
        distributor.setStatus(DistributorStatus.ACTIVE);
        distributor.setLastConnection(LocalDateTime.now());
        
        // Salva il distributore
        distributor = distributorRepository.save(distributor);
        
        // Carica tutti i tipi di rifornimento
        List<SupplyType> allSupplyTypes = supplyTypeRepository.findAll();
        
        // Crea un DistributorSupply per ogni SupplyType con livello 100
        for (SupplyType supplyType : allSupplyTypes) {
            DistributorSupply supply = new DistributorSupply(distributor, supplyType, 100);
            distributor.getSupplies().add(supply);
        }
        
        // Salva di nuovo il distributore con i rifornimenti
        return distributorRepository.save(distributor);
    }

    /**
     * Trova tutti i distributori
     */
    public List<Distributor> findAllDistributors() {
        return distributorRepository.findAll();
    }

    /**
     * Conta il numero di erogazioni di un distributore nella data di oggi
     */
    public Long countTodayDispenses(String distributorId) {
        LocalDateTime startOfDay = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime endOfDay = LocalDateTime.now().withHour(23).withMinute(59).withSecond(59).withNano(999999999);
        
        return purchaseRepository.countByDistributorAndTimestampBetween(distributorId, startOfDay, endOfDay);
    }

    /**
     * Elimina un distributore dato l'ID
     */
    @Transactional
    public boolean deleteDistributor(String id) {
        Optional<Distributor> distributor = distributorRepository.findById(id);
        if (distributor.isPresent()) {
            distributorRepository.delete(distributor.get());
            return true;
        }
        return false;
    }

    /**
     * Cambia lo stato di un distributore (ACTIVE/INACTIVE)
     */
    @Transactional
    public Optional<Distributor> toggleDistributorStatus(String id) {
        Optional<Distributor> optionalDistributor = distributorRepository.findById(id);
        
        if (optionalDistributor.isEmpty()) {
            return Optional.empty();
        }
        
        Distributor distributor = optionalDistributor.get();
        
        // Toggle tra ACTIVE e INACTIVE
        if (distributor.getStatus() == DistributorStatus.ACTIVE) {
            distributor.setStatus(DistributorStatus.INACTIVE);
        } else {
            distributor.setStatus(DistributorStatus.ACTIVE);
        }
        
        return Optional.of(distributorRepository.save(distributor));
    }

    /**
     * Ripristina tutti i livelli di fornitura di un distributore al 100%
     */
    @Transactional
    public Optional<Distributor> refillSupplies(String id) {
        Optional<Distributor> optionalDistributor = distributorRepository.findById(id);
        
        if (optionalDistributor.isEmpty()) {
            return Optional.empty();
        }
        
        Distributor distributor = optionalDistributor.get();
        
        // Imposta tutti i supplies a 100
        for (DistributorSupply supply : distributor.getSupplies()) {
            supply.setLevel(100);
        }
        
        return Optional.of(distributorRepository.save(distributor));
    }

    /**
     * Cambia lo stato del distributore da MAINTENANCE ad ACTIVE
     */
    @Transactional
    public Optional<Distributor> setActiveStatus(String id) {
        Optional<Distributor> optionalDistributor = distributorRepository.findById(id);
        
        if (optionalDistributor.isEmpty()) {
            return Optional.empty();
        }
        
        Distributor distributor = optionalDistributor.get();
        distributor.setStatus(DistributorStatus.ACTIVE);
        
        return Optional.of(distributorRepository.save(distributor));
    }

    /**
     * Cambia lo stato del distributore ad MAINTENANCE
     */
    @Transactional
    public Optional<Distributor> setMaintenanceStatus(String id) {
        Optional<Distributor> optionalDistributor = distributorRepository.findById(id);
        
        if (optionalDistributor.isEmpty()) {
            return Optional.empty();
        }
        
        Distributor distributor = optionalDistributor.get();
        distributor.setStatus(DistributorStatus.SUSPENDED);
        
        return Optional.of(distributorRepository.save(distributor));
    }

}
