package com.shopmate.dto;

import java.time.LocalDateTime;

import com.shopmate.entity.Review;

public class ReviewResponse {

    private final Integer id;
    private final Integer userId;
    private final String reviewerName;
    private final Integer businessId;
    private final String businessName;
    private final Integer rating;
    private final String comment;
    private final LocalDateTime createdAt;

    public ReviewResponse(Review review) {

        this.id = review.getId();

        this.userId = review.getUser().getId();

        this.reviewerName = review.getUser().getName();

        this.businessId = review.getBusiness().getId();

        this.businessName = review.getBusiness().getBusinessName();

        this.rating = review.getRating();

        this.comment = review.getComment();

        this.createdAt = review.getCreatedAt();
    }

    public Integer getId() {
        return id;
    }

    public Integer getUserId() {
        return userId;
    }

    public String getReviewerName() {
        return reviewerName;
    }

    public Integer getBusinessId() {
        return businessId;
    }

    public String getBusinessName() {
        return businessName;
    }

    public Integer getRating() {
        return rating;
    }

    public String getComment() {
        return comment;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}