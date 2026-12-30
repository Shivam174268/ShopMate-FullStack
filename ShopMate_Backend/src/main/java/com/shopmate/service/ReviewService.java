package com.shopmate.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.shopmate.dto.ReviewRequest;
import com.shopmate.dto.ReviewResponse;
import com.shopmate.entity.Business;
import com.shopmate.entity.Review;
import com.shopmate.entity.User;
import com.shopmate.repository.BusinessRepository;
import com.shopmate.repository.ReviewRepository;
import com.shopmate.repository.UserRepository;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BusinessRepository businessRepository;
    private final UserRepository userRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            BusinessRepository businessRepository,
            UserRepository userRepository) {

        this.reviewRepository = reviewRepository;
        this.businessRepository = businessRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ReviewResponse createReview(ReviewRequest request) {

        if (request.getUserId() == null ||
                request.getBusinessId() == null) {
            throw new IllegalArgumentException(
                    "User ID and Business ID are required");
        }

        if (request.getRating() == null ||
                request.getRating() < 1 ||
                request.getRating() > 5) {

            throw new IllegalArgumentException(
                    "Rating must be between 1 and 5");
        }

        if (request.getComment() == null ||
                request.getComment().trim().isEmpty()) {

            throw new IllegalArgumentException(
                    "Comment is required");
        }

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        Business business = businessRepository.findById(
                request.getBusinessId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Business not found"));

        Review review = new Review();

        review.setUser(user);
        review.setBusiness(business);
        review.setRating(request.getRating());
        review.setComment(request.getComment().trim());

        Review savedReview = reviewRepository.save(review);

        return new ReviewResponse(savedReview);
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> getReviewsByBusiness(Integer businessId) {

        if (!businessRepository.existsById(businessId)) {
            throw new IllegalArgumentException("Business not found");
        }

        return reviewRepository
                .findByBusiness_IdOrderByCreatedAtDesc(businessId)
                .stream()
                .map(ReviewResponse::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> getAllReviews() {

        return reviewRepository.findAll()
                .stream()
                .map(ReviewResponse::new)
                .toList();
    }
}