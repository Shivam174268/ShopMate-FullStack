package com.shopmate.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/business-owner")
public class BusinessOwnerController {

    @GetMapping("/test")
    public Map<String, String> businessOwnerTest() {

        Map<String, String> response = new HashMap<>();

        response.put("status", "success");
        response.put("role", "BUSINESS_OWNER");
        response.put("message", "Welcome to ShopMate Business Owner Dashboard!");
        response.put("dashboard", "business-owner-dashboard.html");

        return response;
    }
}