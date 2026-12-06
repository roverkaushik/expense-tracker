package com.kaushik.expensetracker.mapper;

import org.springframework.stereotype.Component;

import com.kaushik.expensetracker.dto.UserRequest;
import com.kaushik.expensetracker.dto.UserResponse;
import com.kaushik.expensetracker.entity.User;

@Component
public class UserMapper {

    public User toEntity(UserRequest request) {

        if (request == null) {
            return null;
        }

        User user = new User();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setContactNumber(request.getContactNumber());
        user.setMonthlyIncome(request.getMonthlyIncome());
        user.setPlainPassword(request.getPlainPassword());

        return user;
    }

    public UserResponse toResponse(User user) {

        if (user == null) {
            return null;
        }

        UserResponse userResponse = new UserResponse();

        userResponse.setUserId(user.getUserId());
        userResponse.setFirstName(user.getFirstName());
        userResponse.setLastName(user.getLastName());
        userResponse.setEmail(user.getEmail());
        userResponse.setContactNumber(user.getContactNumber());
        userResponse.setMonthlyIncome(user.getMonthlyIncome());
        userResponse.setPlainPassword(user.getPlainPassword());

        return userResponse;
    }
}
