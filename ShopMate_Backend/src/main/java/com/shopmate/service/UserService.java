package com.shopmate.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.shopmate.entity.User;
import com.shopmate.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User registerUser(User user) {

        if (user.getName() == null || user.getName().isBlank()) {
            throw new RuntimeException("Name is required");
        }

        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new RuntimeException("Email is required");
        }

        if (user.getPassword() == null || user.getPassword().isBlank()) {
            throw new RuntimeException("Password is required");
        }

        // Validate User Role
        if (user.getRole() == null || user.getRole().isBlank()) {
            throw new RuntimeException("Please select your account type");
        }

        String role = user.getRole().trim().toUpperCase();

        if (!role.equals("CUSTOMER") &&
            !role.equals("BUSINESS_OWNER")) {

            throw new RuntimeException("Invalid user role");
        }

        user.setRole(role);

        // Normalize Email
        String email = user.getEmail().trim().toLowerCase();

        user.setEmail(email);

        // Check Existing Email
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already registered");
        }

        // Encrypt Password
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // Save User
        return userRepository.save(user);
    }

    public User loginUser(String email, String password) {

        if (email == null || email.isBlank()) {
            throw new RuntimeException("Email is required");
        }

        if (password == null || password.isBlank()) {
            throw new RuntimeException("Password is required");
        }

        email = email.trim().toLowerCase();

        User user = userRepository.findByEmail(email);

        if (user == null) {
            throw new RuntimeException("Email not registered");
        }

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        return user;
    }
}