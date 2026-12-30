
package com.shopmate.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

import com.shopmate.entity.ShopOrder;

public interface OrderRepository extends JpaRepository<ShopOrder, Integer> {

    // BUSINESS_OWNER: Get all business orders
    List<ShopOrder> findAllByBusiness_Owner_EmailOrderByCreatedAtDesc(String email);

    // BUSINESS_OWNER: Get particular business order
    Optional<ShopOrder> findByIdAndBusiness_Owner_Email(Integer id, String email);

    // BUSINESS_OWNER: Order statistics
    long countByBusiness_Owner_Email(String email);

    long countByBusiness_Owner_EmailAndStatus(String email, String status);

    // CUSTOMER: Get all personal orders
    List<ShopOrder> findAllByCustomerEmailOrderByCreatedAtDesc(String email);

    // CUSTOMER: Get particular personal order
    Optional<ShopOrder> findByIdAndCustomerEmail(Integer id, String email);

    // BUSINESS_OWNER: LOCK ORDER DURING STATUS UPDATE
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM ShopOrder o WHERE o.id = :id AND o.business.owner.email = :email")
    Optional<ShopOrder> findOrderForUpdate(
            @Param("id") Integer id,
            @Param("email") String email);
}
