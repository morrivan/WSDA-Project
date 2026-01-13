package com.ivanmorr.wsda_project.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    // ==================== PASSWORD ENCODER ====================

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // ==================== SECURITY FILTER CHAINS ====================

    // Configurazione sicurezza per l'area MANAGER (/manager/**)
    @Bean
    @Order(1)
    public SecurityFilterChain managerSecurityFilterChain(HttpSecurity http) throws Exception {
        http
            .securityMatcher("/manager/**", "/api/manager/**")
            .authorizeHttpRequests(auth -> auth
                // Pagina di login accessibile a tutti
                .requestMatchers("/manager/login.html").permitAll()
                // Tutto il resto richiede ruolo MANAGER
                .anyRequest().hasRole("MANAGER")
            )
            .formLogin(form -> form
                .loginPage("/manager/login.html")
                .loginProcessingUrl("/api/manager/login")
                .defaultSuccessUrl("/manager/dashboard.html", true)
                .failureUrl("/manager/login.html?error=true")
                .permitAll()
            )
            .logout(logout -> logout
                .logoutUrl("/api/manager/logout")
                .logoutSuccessUrl("/manager/login.html?logout=true")
                .invalidateHttpSession(true)
                .deleteCookies("JSESSIONID")
                .permitAll()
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
                .defaultSuccessUrl("/maintenance/dashboard.html", true)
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
                .defaultSuccessUrl("/customer/dashboard.html", true)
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
            .csrf(csrf -> csrf.disable());

        return http.build();
    }

    // Configurazione sicurezza generale (risorse pubbliche e API distributori)
    @Bean
    @Order(4)
    public SecurityFilterChain defaultSecurityFilterChain(HttpSecurity http) throws Exception {
        http
            .authorizeHttpRequests(auth -> auth
                // Risorse statiche pubbliche
                .requestMatchers("/assets/**", "/xml/**").permitAll()
                // Dashboard distributore (usata dai distributori fisici)
                .requestMatchers("/distributor/**").permitAll()
                // API distributori - endpoint pubblici (chiamati dai distributori fisici)
                .requestMatchers(
                    "/api/distributor/*/beverages",
                    "/api/distributor/*/connected-user",
                    "/api/distributor/*/dispense/**",
                    "/api/distributor/*"
                ).permitAll()
                // API distributori - endpoint riservati al manager
                .requestMatchers("/api/distributor/create", "/api/distributor/machines-status").hasRole("MANAGER")
                // Pagina root
                .requestMatchers("/", "/index.html").permitAll()
                // Tutto il resto richiede autenticazione
                .anyRequest().authenticated()
            )
            .csrf(csrf -> csrf.disable());

        return http.build();
    }
}
