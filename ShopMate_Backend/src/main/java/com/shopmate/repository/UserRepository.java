package com.shopmate.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.shopmate.entity.User;

public interface UserRepository extends JpaRepository<User, Integer> {

    boolean existsByEmail(String email);

    User findByEmail(String email);
}