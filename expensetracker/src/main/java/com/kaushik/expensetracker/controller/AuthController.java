package com.kaushik.expensetracker.controller;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import com.kaushik.expensetracker.dto.AuthResponse;
import com.kaushik.expensetracker.dto.LoginRequest;
import com.kaushik.expensetracker.entity.RevokedToken;
import com.kaushik.expensetracker.entity.User;
import com.kaushik.expensetracker.repository.RevokedTokenRepository;
import com.kaushik.expensetracker.repository.UserRepository;
import com.kaushik.expensetracker.security.JwtService;

import java.time.ZoneId;
import java.util.Date;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final RevokedTokenRepository revokedTokenRepository;
    private final UserRepository userRepository;

    public AuthController(
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            RevokedTokenRepository revokedTokenRepository,
            UserRepository userRepository) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.revokedTokenRepository = revokedTokenRepository;
        this.userRepository = userRepository;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()));

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String token = jwtService.generateToken(userDetails, user.getRole());

        AuthResponse response = AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .build();

        return ResponseEntity.ok(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @RequestHeader("Authorization") String authorizationHeader) {

        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            String token = authorizationHeader.substring(7);
            String jti = jwtService.extractJti(token);
            long expirationMillis = jwtService.extractExpiration(token);

            RevokedToken revokedToken = RevokedToken.builder()
                    .jti(jti)
                    .expiryDate(new Date(expirationMillis).toInstant()
                            .atZone(ZoneId.systemDefault())
                            .toLocalDateTime())
                    .build();

            revokedTokenRepository.save(revokedToken);
        }

        return ResponseEntity.noContent().build();
    }
}
