package com.ivanmorr.wsda_project.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.ivanmorr.wsda_project.models.Customer;
import com.ivanmorr.wsda_project.models.Distributor;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, String> {
    // String poichè l'id è del tipo "C001", "C002", ecc..
    
    Optional<Customer> findByConnectedDistributor(Distributor distributor);

    Optional<Customer> findByEmail(String email);
    
    // Optional<Customer> findById(String id);
    
}
