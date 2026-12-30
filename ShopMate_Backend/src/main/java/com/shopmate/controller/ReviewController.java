package com.shopmate.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.shopmate.dto.ReviewRequest;
import com.shopmate.dto.ReviewResponse;
import com.shopmate.service.ReviewService;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    public ResponseEntity<?> createReview(
            @RequestBody ReviewRequest request) {

        try {
            ReviewResponse response =
                    reviewService.createReview(request);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(response);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }

    @GetMapping("/business/{businessId}")
    public ResponseEntity<?> getReviewsByBusiness(
            @PathVariable Integer businessId) {

        try {
            List<ReviewResponse> reviews =
                    reviewService.getReviewsByBusiness(businessId);

            return ResponseEntity.ok(reviews);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<List<ReviewResponse>> getAllReviews() {

        return ResponseEntity.ok(
                reviewService.getAllReviews());
    }
}