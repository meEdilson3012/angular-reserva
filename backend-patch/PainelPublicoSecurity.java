package com.deved.reserva.Controller;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;

import java.util.List;

/** Liberta apenas /publico/**; o resto continua no ConfigSecurity. */
@Configuration
public class PainelPublicoSecurity {

    @Bean
    @Order(1)
    SecurityFilterChain painelPublico(HttpSecurity http) throws Exception {
        return http.securityMatcher("/publico/**")
                .cors(c -> c.configurationSource(req -> {
                    var cors = new CorsConfiguration();
                    cors.setAllowedOrigins(List.of("http://localhost:4200"));
                    cors.setAllowedMethods(List.of("GET"));
                    return cors;
                }))
                .authorizeHttpRequests(a -> a.anyRequest().permitAll())
                .build();
    }
}
