
package com.shopmate.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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

import com.shopmate.entity.ShopOrder;
import com.shopmate.entity.User;
import com.shopmate.service.OrderService;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // CREATE ORDER - CUSTOMER ONLY
    @PostMapping("/create")
    public ResponseEntity<?> createOrder(
            @RequestParam Integer businessId,
            @RequestParam Integer productId,
            @AuthenticationPrincipal User user,
            @RequestBody ShopOrder order) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!"CUSTOMER".equals(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only customers can place orders");
        }

        try {
            order.setCustomerEmail(user.getEmail());
            order.setCustomerName(user.getName());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(orderService.createOrder(
                            businessId, productId, order));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // GET MY ORDERS - BUSINESS_OWNER
    @GetMapping("/my-orders")
    public ResponseEntity<?> getMyOrders(
            @AuthenticationPrincipal User user) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!"BUSINESS_OWNER".equals(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only business owners can access this API");
        }

        return ResponseEntity.ok(
                orderService.getMyOrders(user.getEmail()));
    }

    // GET SINGLE ORDER - BUSINESS_OWNER
    @GetMapping("/{id:\\d+}")
    public ResponseEntity<?> getOrder(
            @PathVariable Integer id,
            @AuthenticationPrincipal User user) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!"BUSINESS_OWNER".equals(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access denied");
        }

        try {
            return ResponseEntity.ok(
                    orderService.getOrder(id, user.getEmail()));

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    // UPDATE ORDER STATUS - BUSINESS_OWNER
    @PutMapping("/{id:\\d+}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Integer id,
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, String> body) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!"BUSINESS_OWNER".equals(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only business owners can update order status");
        }

        try {
            return ResponseEntity.ok(
                    orderService.updateStatus(
                            id,
                            user.getEmail(),
                            body.get("status")));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // DELETE ORDER - BUSINESS_OWNER
    @DeleteMapping("/{id:\\d+}")
    public ResponseEntity<?> deleteOrder(
            @PathVariable Integer id,
            @AuthenticationPrincipal User user) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!"BUSINESS_OWNER".equals(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only business owners can delete orders");
        }

        try {
            orderService.deleteOrder(id, user.getEmail());

            return ResponseEntity.ok(
                    "Order deleted successfully");

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // ORDER STATISTICS - BUSINESS_OWNER
    @GetMapping("/statistics")
    public ResponseEntity<?> getStatistics(
            @AuthenticationPrincipal User user) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!"BUSINESS_OWNER".equals(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access denied");
        }

        String email = user.getEmail();

        return ResponseEntity.ok(
                Map.of(
                        "totalOrders", orderService.getTotalOrders(email),
                        "pendingOrders", orderService.getPendingOrders(email),
                        "acceptedOrders", orderService.getAcceptedOrders(email),
                        "deliveredOrders", orderService.getDeliveredOrders(email)
                )
        );
    }

    // REVENUE ANALYTICS - BUSINESS_OWNER
    @GetMapping("/revenue-analytics")
    public ResponseEntity<?> getRevenueAnalytics(
            @AuthenticationPrincipal User user) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!"BUSINESS_OWNER".equals(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only business owners can access revenue analytics");
        }

        try {
            return ResponseEntity.ok(
                    orderService.getRevenueAnalytics(user.getEmail()));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // CUSTOMER: VIEW ALL PURCHASED ORDERS
    @GetMapping("/my-purchases")
    public ResponseEntity<?> getCustomerPurchases(
            @AuthenticationPrincipal User user) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!"CUSTOMER".equals(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only customers can view their purchases.");
        }

        return ResponseEntity.ok(
                orderService.getCustomerOrders(user.getEmail())
        );
    }

    // CUSTOMER: TRACK A SPECIFIC ORDER
    @GetMapping("/track/{id:\\d+}")
    public ResponseEntity<?> trackCustomerOrder(
            @PathVariable Integer id,
            @AuthenticationPrincipal User user) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!"CUSTOMER".equals(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only customers can track their orders.");
        }

        try {
            return ResponseEntity.ok(
                    orderService.getCustomerOrder(id, user.getEmail())
            );

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }
}
