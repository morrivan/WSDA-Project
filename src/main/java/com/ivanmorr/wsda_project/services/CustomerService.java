package com.ivanmorr.wsda_project.services;

import com.ivanmorr.wsda_project.models.Customer;
import com.ivanmorr.wsda_project.models.Distributor;
import com.ivanmorr.wsda_project.repositories.CustomerRepository;
import com.ivanmorr.wsda_project.repositories.DistributorRepository;
import com.ivanmorr.wsda_project.utils.IdGenerator;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class CustomerService {

    private final IdGenerator idGenerator;
    private final CustomerRepository customerRepository;
    private final DistributorRepository distributorRepository;
    private final PasswordEncoder passwordEncoder;

    public CustomerService(CustomerRepository customerRepository,
            DistributorRepository distributorRepository, IdGenerator idGenerator,
            PasswordEncoder passwordEncoder) {
        this.customerRepository = customerRepository;
        this.distributorRepository = distributorRepository;
        this.idGenerator = idGenerator;
        this.passwordEncoder = passwordEncoder;
    }

    // trova un cliente per email
    public Optional<Customer> findByEmail(String email) {
        return customerRepository.findByEmail(email);
    }

    // Trova un cliente per Id
    public Optional<Customer> findById(String id) {
        return customerRepository.findById(id);
    }

    /**
     * Login del cliente (verifica email)
     * NOTE: In futuro andrà sostituito con Spring Security e verrà aggiunto la
     * verifica della password
     */
    public Optional<Customer> login(String email, String password) {
        Optional<Customer> customer = customerRepository.findByEmail(email);

        if (customer.isEmpty()) {
            return Optional.empty();
        }

        // Verifica password (in futuro sarà hash)
        // if (!customer.get().getPassword().equals(password)) {
        // return Optional.empty();
        // }

        return customer;
    }

    // Registrazione nuovo cliente
    @Transactional // vogliamo che tutte le operazione vadano a buon fine. Altrimenti annulla tutto
                   // ciò fatto fino a quel momento
    public Customer register(String name, String surname, String email, String password) {
        // Verifica se l'email esiste già
        if (customerRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("Email già registrata");
        }

        String customerId = idGenerator.generateNextId("customers", "C", "id");

        Customer customer = new Customer();
        customer.setId(customerId);
        customer.setName(name);
        customer.setSurname(surname);
        customer.setEmail(email);
        customer.setPassword(passwordEncoder.encode(password));
        customer.setCredito(BigDecimal.ZERO);

        return customerRepository.save(customer);
    }

    // Connessione a distributore
    @Transactional
    public void connectToDistributor(Customer customer, String distributorId) {
        Optional<Distributor> distributor = distributorRepository.findById(distributorId);

        if (distributor.isEmpty()) {
            throw new IllegalArgumentException("Distributore non trovato");
        }

        // Verifica se il distributore ha già un altro utente connesso
        Optional<Customer> alreadyConnected = customerRepository.findByConnectedDistributor(distributor.get());
        if (alreadyConnected.isPresent() && !alreadyConnected.get().getId().equals(customer.getId())) {
            throw new IllegalArgumentException("Distributore già occupato da un altro utente");
        }

        // Disconnetti da eventuale distributore precedente
        if (customer.getConnectedDistributor() != null) {
            disconnect(customer);
        }

        customer.setConnectedDistributor(distributor.get());
        customer.setConnectedAt(LocalDateTime.now());
        customerRepository.save(customer);
    }

    // Disconnessione distributore
    @Transactional
    public void disconnect(Customer customer) {
        customer.setConnectedDistributor(null);
        customer.setConnectedAt(null);
        customerRepository.save(customer);
    }

    // Ricarica credtto
    @Transactional
    public void rechargeCredit(Customer customer, BigDecimal amount) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("L'importo deve essere positivo");
        }

        customer.setCredito(customer.getCredito().add(amount));
        customerRepository.save(customer);
    }
}
