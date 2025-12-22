package com.ivanmorr.wsda_project.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.ivanmorr.wsda_project.models.Customer;
import com.ivanmorr.wsda_project.models.Distributor;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, String> {
    // String poichè l'ID è del tipo "C001", "C023", ecc...
    
    Optional<Customer> findByConnectedDistributor(Distributor distributor);

    Optional<Customer> findByEmail(String email);
    
}
