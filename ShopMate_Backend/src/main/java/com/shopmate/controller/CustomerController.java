package com.shopmate.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/customer")
@CrossOrigin(origins = {
    "http://127.0.0.1:5500",
    "http://localhost:5500"
})
public class CustomerController {

    @GetMapping("/test")
    public Map<String, String> customerTest() {

        Map<String, String> response = new HashMap<>();

        response.put("status", "success");
        response.put("role", "CUSTOMER");
        response.put("message",
            "Welcome to ShopMate Customer Dashboard!");
        response.put("dashboard", "customer-dashboard.html");

        return response;
    }
}