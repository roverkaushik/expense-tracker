package com.kaushik.expensetracker.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
@Entity
@Table(name="users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;
    @Column(nullable = false)
    private String firstName;
    @Column(nullable = false)
    private String lastName;
    @Column(nullable = false, unique = true)
    private String email;
    private String password;
    private String plainPassword;
    private String contactNumber;
    @Column(precision = 12, scale = 2)
    private BigDecimal monthlyIncome;
    private LocalDateTime createdAt;
    private LocalDateTime lastLoggedIn;
    @Column(nullable = false)
    private String role = "USER";
}
