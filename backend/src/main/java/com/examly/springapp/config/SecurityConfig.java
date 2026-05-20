// package com.examly.springapp.config;

// import org.springframework.context.annotation.Bean;
// import org.springframework.context.annotation.Configuration;
// import org.springframework.security.config.annotation.web.builders.HttpSecurity;
// import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
// import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
// import org.springframework.security.crypto.password.PasswordEncoder;
// import org.springframework.security.web.SecurityFilterChain;
// import org.springframework.web.cors.CorsConfiguration;
// import org.springframework.web.cors.CorsConfigurationSource;
// import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

// import java.util.Arrays;

// @Configuration
// @EnableWebSecurity
// public class SecurityConfig {

//     @Bean
//     public PasswordEncoder passwordEncoder() {
//         return new BCryptPasswordEncoder();
//     }

//     @Bean
//     public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
//         http
//                 .cors().and()
//                 .csrf().disable()
//                 .authorizeHttpRequests(authz -> authz
//                         // Public endpoints
//                         .requestMatchers("/users/login", "/users/register", "/users/forgot-password",
//                                 "/users/reset-password")
//                         .permitAll()

//                         // Admin only endpoints
//                         .requestMatchers("/users/**", "/reports/**").hasRole("ADMIN")

//                         // Manager and Admin endpoints
//                         .requestMatchers("/suppliers/**", "/warehouses/**", "/inventory/adjust/**")
//                         .hasAnyRole("MANAGER", "ADMIN")

//                         // All authenticated users
//                         .requestMatchers("/products/**", "/inventory/**", "/orders/**").authenticated()

//                         // Default - require authentication
//                         .anyRequest().authenticated())
//                 .formLogin().disable()
//                 .httpBasic().disable();

//         return http.build();
//     }

//     @Bean
//     public CorsConfigurationSource corsConfigurationSource() {
//         CorsConfiguration configuration = new CorsConfiguration();
//         configuration.setAllowedOrigins(Arrays.asList(
//                 "https://8081-fbebcacbdaaceacaafdabbbfaadeca.premiumproject.examly.io",
//                 "http://localhost:8081"));
//         configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
//         configuration.setAllowedHeaders(Arrays.asList("*"));
//         configuration.setAllowCredentials(true);

//         UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
//         source.registerCorsConfiguration("/**", configuration); // Apply CORS config to all endpoints
//         return source;
//     }
// }
