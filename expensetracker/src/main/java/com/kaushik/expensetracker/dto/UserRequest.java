package com.kaushik.expensetracker.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserRequest {

    @NotBlank(message = "First Name is required")
    private String firstName;
    @NotBlank(message = "Last Name is required")
    private String lastName;
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;
    @NotBlank(message = "Contact Number is required")
    private String contactNumber;
    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;
    @jakarta.validation.constraints.DecimalMin(value = "0", message = "Monthly income cannot be negative")
    @jakarta.validation.constraints.Digits(integer = 10, fraction = 2, message = "Monthly income can have maximum 2 decimal places")
    private BigDecimal monthlyIncome;
    private String plainPassword;
}
