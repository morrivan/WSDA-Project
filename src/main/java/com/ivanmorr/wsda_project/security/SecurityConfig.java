package com.ivanmorr.wsda_project.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    // ==================== PASSWORD ENCODER ====================
    // Bean per far in modo da criptare la password

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // ==================== AUTHENTICATION SUCCESS HANDLERS ====================
    // Handler personalizzati che verificano il ruolo corretto dopo l'autenticazione.
    // Se l'utente non ha il ruolo appropriato per l'area, la sessione viene invalidata.

    /**
     * Crea un AuthenticationSuccessHandler che verifica se l'utente ha il ruolo richiesto.
     * Se non lo ha, invalida la sessione e reindirizza alla pagina di login con errore.
     */
    private AuthenticationSuccessHandler roleCheckingSuccessHandler(String requiredRole, String successUrl, String loginUrl) {
        return (HttpServletRequest request, HttpServletResponse response, Authentication authentication) -> {
            boolean hasRole = authentication.getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_" + requiredRole));
            
            if (hasRole) {
                // Ruolo corretto, reindirizza alla dashboard
                response.sendRedirect(successUrl);
            } else {
                // Ruolo sbagliato: invalida la sessione e reindirizza al login con errore
                request.getSession().invalidate();
                response.sendRedirect(loginUrl + "?error=wrong_role");
            }
        };
    }

    // ==================== SECURITY FILTER CHAINS ====================
    // Spring fa l'autowire del service CustomUserDetailsService (poichè annotato con @Service)

    // Configurazione sicurezza per l'area MANAGER (/manager/**)
    @Bean
    @Order(1) // serve per definire l'ordine con il quale verificare i filtri
    public SecurityFilterChain managerSecurityFilterChain(HttpSecurity http) throws Exception {
        http
            // dice che questa chain si applica alle sole richieste /manager/** e /api/manager/**
            .securityMatcher("/manager/**", "/api/manager/**")
            .authorizeHttpRequests(auth -> auth
                // Pagina di login accessibile a tutti
                .requestMatchers("/manager/login.html").permitAll()
                // Tutto il resto richiede ruolo MANAGER
                .anyRequest().hasRole("MANAGER")
            )
            // qui spring security gestisce automaticamente il login, usando ii metodi di CustomUserDetailsService, che è esteso da UserDetailsService.
            // Inoltre, automaticamente, crea una sessione con JSESSIONID, che indica l'utente connesso
            .formLogin(form -> form
                .loginPage("/manager/login.html") // pagina html del form di login
                .loginProcessingUrl("/api/manager/login") // sostituisce l'endpoint nel controller (che è stato cancellato)
                .successHandler(roleCheckingSuccessHandler("MANAGER", "/manager/dashboard.html", "/manager/login.html")) // verifica ruolo prima di reindirizzare
                .failureUrl("/manager/login.html?error=true") // in caso di errore manda alla stessa pagina con un paramentro errore nell'url
                .permitAll()
            )
            .logout(logout -> logout
                .logoutUrl("/api/manager/logout") // sostituisce l'endpoint nel controller
                .logoutSuccessUrl("/manager/login.html?logout=true") // logout in caso di successo
                .invalidateHttpSession(true) // invalida la sessione
                .deleteCookies("JSESSIONID")
                .permitAll()
            )
            // questo serve se un altro tipo di utente è autenticato e prova ad accedere a /manager/** o /api/manager/**,
            // vinee reindirizzato al login manager con messaggio di errore
            .exceptionHandling(ex -> ex
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    // Se l'utente è autenticato ma non ha il ruolo giusto, reindirizza al login manager
                    response.sendRedirect("/manager/login.html?error=access_denied");
                })
            )
            .csrf(csrf -> csrf.disable()); // Disabilita CSRF per semplicità con le API REST

        return http.build();
    }

    // Configurazione sicurezza per l'area TECHNICIAN/MAINTENANCE (/maintenance/**)
    @Bean
    @Order(2)
    public SecurityFilterChain technicianSecurityFilterChain(HttpSecurity http) throws Exception {
        http
            .securityMatcher("/maintenance/**", "/api/maintenance/**")
            .authorizeHttpRequests(auth -> auth
                // Pagina di login accessibile a tutti
                .requestMatchers("/maintenance/login.html").permitAll()
                // Tutto il resto richiede ruolo TECHNICIAN
                .anyRequest().hasRole("TECHNICIAN")
            )
            .formLogin(form -> form
                .loginPage("/maintenance/login.html")
                .loginProcessingUrl("/api/maintenance/login")
                .successHandler(roleCheckingSuccessHandler("TECHNICIAN", "/maintenance/dashboard.html", "/maintenance/login.html")) // verifica ruolo prima di reindirizzare
                .failureUrl("/maintenance/login.html?error=true")
                .permitAll()
            )
            .logout(logout -> logout
                .logoutUrl("/api/maintenance/logout")
                .logoutSuccessUrl("/maintenance/login.html?logout=true")
                .invalidateHttpSession(true)
                .deleteCookies("JSESSIONID")
                .permitAll()
            )
            .exceptionHandling(ex -> ex
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    // Se l'utente è autenticato ma non ha il ruolo giusto, reindirizza al login tecnico
                    response.sendRedirect("/maintenance/login.html?error=access_denied");
                })
            )
            .csrf(csrf -> csrf.disable());

        return http.build();
    }


    // Configurazione sicurezza per l'area CUSTOMER (/customer/**)
    @Bean
    @Order(3)
    public SecurityFilterChain customerSecurityFilterChain(HttpSecurity http) throws Exception {
        http
            .securityMatcher("/customer/**", "/api/customer/**")
            .authorizeHttpRequests(auth -> auth
                // Pagine di login e registrazione accessibili a tutti
                .requestMatchers("/customer/login.html", "/customer/register.html").permitAll()
                // Endpoint di registrazione accessibile a tutti
                .requestMatchers("/api/customer/register").permitAll()
                // Tutto il resto richiede ruolo CUSTOMER
                .anyRequest().hasRole("CUSTOMER")
            )
            .formLogin(form -> form
                .loginPage("/customer/login.html")
                .loginProcessingUrl("/api/customer/login")
                .successHandler(roleCheckingSuccessHandler("CUSTOMER", "/customer/dashboard.html", "/customer/login.html")) // verifica ruolo prima di reindirizzare
                .failureUrl("/customer/login.html?error=true")
                .permitAll()
            )
            .logout(logout -> logout
                .logoutUrl("/api/customer/logout")
                .logoutSuccessUrl("/customer/login.html?logout=true")
                .invalidateHttpSession(true)
                .deleteCookies("JSESSIONID")
                .permitAll()
            )
            .exceptionHandling(ex -> ex
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    // Se l'utente è autenticato ma non ha il ruolo giusto, reindirizza al login cliente
                    response.sendRedirect("/customer/login.html?error=access_denied");
                })
            )
            .csrf(csrf -> csrf.disable());

        return http.build();
    }

    // Configurazione sicurezza generale (risorse pubbliche e API distributori)
    // tutto ciò che non rientra nelle chain di manager, technician e customer
    @Bean
    @Order(4) // ultimo nella chain ad essere verificato
    public SecurityFilterChain defaultSecurityFilterChain(HttpSecurity http) throws Exception {
        http
            .authorizeHttpRequests(auth -> auth // cattura tutte le richieste rimanenti
                // Risorse pubbliche
                .requestMatchers("/error", "/error.html").permitAll() // Pagina di errore e endpoint di errore
                .requestMatchers("/assets/**", "/xml/**").permitAll() // Risorse statiche pubbliche
                .requestMatchers("/distributor/**").permitAll() // Dashboard distributore (usata dai distributori fisici)
                // API distributori - endpoint riservati al manager (devono essere prima dei pattern generici)
                .requestMatchers("/api/distributor/create").hasRole("MANAGER")
                // machines-status accessibile sia da MANAGER che da TECHNICIAN
                .requestMatchers("/api/distributor/machines-status").hasAnyRole("MANAGER", "TECHNICIAN")
                // API distributori - endpoint pubblici (chiamati dai distributori fisici)
                .requestMatchers(
                    "/api/distributor/*/beverages",
                    "/api/distributor/*/connected-user",
                    "/api/distributor/*/dispense/**"
                ).permitAll()
                // GET su singolo distributore (info) - pubblico
                .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/distributor/*").permitAll()
                // DELETE e POST su singolo distributore - riservati al manager
                .requestMatchers(org.springframework.http.HttpMethod.DELETE, "/api/distributor/*").hasRole("MANAGER")
                .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/distributor/*/toggle-status").hasRole("MANAGER")
                // Pagina root
                .requestMatchers("/", "/index.html").permitAll()
                // Tutto il resto richiede autenticazione
                .anyRequest().authenticated()
            )
            .csrf(csrf -> csrf.disable());

        return http.build();
    }
}
