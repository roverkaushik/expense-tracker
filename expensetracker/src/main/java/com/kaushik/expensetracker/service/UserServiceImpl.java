package com.kaushik.expensetracker.service;

import com.kaushik.expensetracker.common.exception.DuplicateResourceException;
import com.kaushik.expensetracker.dto.UserRequest;
import com.kaushik.expensetracker.dto.UserResponse;
import com.kaushik.expensetracker.entity.Expense;
import com.kaushik.expensetracker.mapper.UserMapper;
import com.kaushik.expensetracker.repository.ExpenseRepository;
import com.kaushik.expensetracker.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.kaushik.expensetracker.entity.User;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final ExpenseRepository expenseRepository;

    public UserServiceImpl(UserRepository userRepository,
            UserMapper userMapper,
            PasswordEncoder passwordEncoder,
            ExpenseRepository expenseRepository) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
        this.expenseRepository = expenseRepository;
    }

    @Override
    @Transactional
    public UserResponse createUser(UserRequest request) {
        User user = userMapper.toEntity(request);

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException(
                    "Email already registered: " + request.getEmail());
        }

        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPlainPassword(request.getPlainPassword() != null ? request.getPlainPassword() : request.getPassword());
        user.setCreatedAt(LocalDateTime.now());

        User savedUser = userRepository.save(user);

        return userMapper.toResponse(savedUser);
    }

    @Override
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream().map(userMapper::toResponse).toList();
    }

    @Override
    public UserResponse getUserById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with userId: " + userId));

        return userMapper.toResponse(user);
    }

    @Override
    @Transactional
    public UserResponse updateUser(Long userId, UserRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException(
                        "User not found with userId: " + userId));

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setContactNumber(request.getContactNumber());

        User updatedUser = userRepository.save(user);

        return userMapper.toResponse(updatedUser);
    }

    @Override
    @Transactional
    public void deleteUser(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException(
                        "User not found with userId: " + userId));

        // Delete all expenses belonging to this user first
        expenseRepository.deleteByUser_UserId(userId);

        userRepository.delete(user);
    }

    @Override
    @Transactional
    public UserResponse updateMonthlyIncome(Long userId, BigDecimal monthlyIncome) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException(
                        "User not found with userId: " + userId));

        user.setMonthlyIncome(monthlyIncome);

        User updatedUser = userRepository.save(user);

        return userMapper.toResponse(updatedUser);
    }
}