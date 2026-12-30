package com.shopmate.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.shopmate.dto.BusinessResponse;
import com.shopmate.entity.Business;
import com.shopmate.entity.User;
import com.shopmate.service.BusinessService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/business")
@CrossOrigin(origins = "*")
public class BusinessController {

    private final BusinessService businessService;

    public BusinessController(BusinessService businessService) {
        this.businessService = businessService;
    }

    // ADD BUSINESS - BUSINESS OWNER ONLY
    @PostMapping("/add")
    @PreAuthorize("hasRole('BUSINESS_OWNER')")
    public ResponseEntity<?> addBusiness(
            @Valid @RequestBody Business business,
            @AuthenticationPrincipal User user) {

        try {
            BusinessResponse response =
                    businessService.saveBusiness(
                            business, user.getEmail());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(response);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // GET ALL BUSINESSES - BOTH ROLES
    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('CUSTOMER','BUSINESS_OWNER')")
    public ResponseEntity<List<BusinessResponse>> getAllBusinesses() {

        return ResponseEntity.ok(
                businessService.getAllBusinesses());
    }

    // GET MY BUSINESSES - BUSINESS OWNER ONLY
    @GetMapping("/my-business")
    @PreAuthorize("hasRole('BUSINESS_OWNER')")
    public ResponseEntity<List<BusinessResponse>> getMyBusinesses(
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(
                businessService.getMyBusinesses(user.getEmail()));
    }

    // GET BUSINESS BY ID - BOTH ROLES
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CUSTOMER','BUSINESS_OWNER')")
    public ResponseEntity<BusinessResponse> getBusinessById(
            @PathVariable Integer id) {

        return businessService.getBusinessById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // UPDATE BUSINESS - BUSINESS OWNER ONLY
    @PutMapping("/update/{id}")
    @PreAuthorize("hasRole('BUSINESS_OWNER')")
    public ResponseEntity<?> updateBusiness(
            @PathVariable Integer id,
            @Valid @RequestBody Business business,
            @AuthenticationPrincipal User user) {

        try {
            BusinessResponse response =
                    businessService.updateBusiness(
                            id, business, user.getEmail());

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {

            if (e.getMessage().contains("not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(e.getMessage());
            }

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());
        }
    }

    // DELETE BUSINESS - BUSINESS OWNER ONLY
    @DeleteMapping("/delete/{id}")
    @PreAuthorize("hasRole('BUSINESS_OWNER')")
    public ResponseEntity<?> deleteBusiness(
            @PathVariable Integer id,
            @AuthenticationPrincipal User user) {

        try {
            boolean deleted = businessService.deleteBusiness(
                    id, user.getEmail());

            if (!deleted) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(
                    "Business deleted successfully");

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(e.getMessage());
        }
    }

    // GET CATEGORIES - BOTH ROLES
    @GetMapping("/categories")
    @PreAuthorize("hasAnyRole('CUSTOMER','BUSINESS_OWNER')")
    public ResponseEntity<List<String>> getAllCategories() {

        return ResponseEntity.ok(
                businessService.getAllCategories());
    }

    // SEARCH BUSINESSES - BOTH ROLES
    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('CUSTOMER','BUSINESS_OWNER')")
    public ResponseEntity<List<BusinessResponse>> searchBusinesses(
            @RequestParam(required = false) String keyword) {

        return ResponseEntity.ok(
                businessService.searchBusinesses(keyword));
    }
}