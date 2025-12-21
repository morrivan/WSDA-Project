package com.ivanmorr.wsda_project.services;

import java.util.Optional;

import org.springframework.stereotype.Service;

import com.ivanmorr.wsda_project.models.Customer;
import com.ivanmorr.wsda_project.models.Distributor;
import com.ivanmorr.wsda_project.repositories.CustomerRepository;
import com.ivanmorr.wsda_project.repositories.DistributorRepository;

@Service
public class DistributorService {

    private final DistributorRepository distributorRepository;
    private final CustomerRepository customerRepository;

    public DistributorService(DistributorRepository distributorRepository, CustomerRepository customerRepository) {
        this.distributorRepository = distributorRepository;
        this.customerRepository = customerRepository;
    }

    // Metodi

    // Trova un distributore avendo l'id
    public Optional<Distributor> findDistributorById(String id) {
        return distributorRepository.findById(id);
    }

    // Trova l'utente connesso a un distributore specifico
    public Optional<Customer> findConnectedUser(String distributorId) {
        Optional<Distributor> distributor = distributorRepository.findById(distributorId);

        if(distributor.isEmpty()) {
            return Optional.empty();
        }
    
        return customerRepository.findByConnectedDistributor(distributor.get());
    }
    
}
