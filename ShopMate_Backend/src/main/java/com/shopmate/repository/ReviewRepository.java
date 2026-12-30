package com.shopmate.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.shopmate.entity.Review;

public interface ReviewRepository extends JpaRepository<Review, Integer> {

    List<Review> findByBusiness_IdOrderByCreatedAtDesc(Integer businessId);

}