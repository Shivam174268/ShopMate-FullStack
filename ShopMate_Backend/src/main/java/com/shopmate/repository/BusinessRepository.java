package com.shopmate.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.shopmate.entity.Business;

public interface BusinessRepository extends JpaRepository<Business, Integer> {

    List<Business> findAllByOwner_Email(String email);

    boolean existsByBusinessNameAndOwner_Email(
            String businessName, String email);

    @Query("SELECT DISTINCT b.category FROM Business b WHERE b.category IS NOT NULL")
    List<String> findAllCategories();

    @Query("""
        SELECT b FROM Business b
        WHERE LOWER(b.businessName) LIKE LOWER(CONCAT('%', :keyword, '%'))
        OR LOWER(b.category) LIKE LOWER(CONCAT('%', :keyword, '%'))
        OR LOWER(b.city) LIKE LOWER(CONCAT('%', :keyword, '%'))
    """)
    List<Business> searchBusinesses(@Param("keyword") String keyword);
}