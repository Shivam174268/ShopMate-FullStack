package com.shopmate.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.shopmate.entity.User;
import com.shopmate.service.JwtService;
import com.shopmate.service.UserService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final JwtService jwtService;

    public AuthController(
            UserService userService,
            JwtService jwtService) {

        this.userService = userService;
        this.jwtService = jwtService;
    }

    // =====================================
    // TEST API
    // =====================================

    @GetMapping("/test")
    public ResponseEntity<String> testApi() {

        return ResponseEntity.ok(
                "ShopMate Backend is Working!"
        );
    }

    // =====================================
    // USER REGISTRATION
    // =====================================

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(
            @RequestBody User user) {

        try {

            userService.registerUser(user);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(Map.of(
                            "message",
                            "User Registered Successfully!"
                    ));

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }

    // =====================================
    // USER LOGIN WITH JWT
    // =====================================

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(
            @RequestBody Map<String, String> request) {

        try {

            String email = request.get("email");
            String password = request.get("password");

            // Verify Login Credentials
            User user = userService.loginUser(
                    email,
                    password
            );

            // Generate JWT Token
            String token = jwtService.generateToken(user);

            // Select Dashboard According to Role
            String dashboard = switch (user.getRole()) {

                case "CUSTOMER" ->
                        "customer-dashboard.html";

                case "BUSINESS_OWNER" ->
                        "dashboard.html";

                default -> null;
            };

            // Invalid Role Check
            if (dashboard == null) {

                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body(Map.of(
                                "message",
                                "Invalid user role"
                        ));
            }

            // Return Login Response
            return ResponseEntity.ok(

                    Map.of(
                            "message", "Login Successful!",
                            "token", token,
                            "name", user.getName(),
                            "email", user.getEmail(),
                            "role", user.getRole(),
                            "dashboard", dashboard
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }

    // =====================================
    // VERIFY JWT TOKEN
    // =====================================

    @GetMapping("/verify")
    public ResponseEntity<?> verifyToken(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal() instanceof User)) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message",
                            "Invalid or expired token"
                    ));
        }

        User user = (User) authentication.getPrincipal();

        return ResponseEntity.ok(

                Map.of(
                        "authenticated", true,
                        "email", user.getEmail(),
                        "name", user.getName(),
                        "role", user.getRole()
                )
        );
    }
}