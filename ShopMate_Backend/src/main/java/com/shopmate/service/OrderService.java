package com.shopmate.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.shopmate.entity.Business;
import com.shopmate.entity.Product;
import com.shopmate.entity.ShopOrder;
import com.shopmate.repository.BusinessRepository;
import com.shopmate.repository.OrderRepository;
import com.shopmate.repository.ProductRepository;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final BusinessRepository businessRepository;
    private final ProductRepository productRepository;

    public OrderService(
            OrderRepository orderRepository,
            BusinessRepository businessRepository,
            ProductRepository productRepository) {

        this.orderRepository = orderRepository;
        this.businessRepository = businessRepository;
        this.productRepository = productRepository;
    }

    // ==========================================
    // CREATE ORDER - CUSTOMER
    // ==========================================

    @Transactional
    public ShopOrder createOrder(
            Integer businessId,
            Integer productId,
            ShopOrder order) {

        if (order.getCustomerName() == null ||
                order.getCustomerName().isBlank()) {

            throw new RuntimeException("Customer name is required");
        }

        if (order.getCustomerEmail() == null ||
                order.getCustomerEmail().isBlank()) {

            throw new RuntimeException("Customer email is required");
        }

        if (order.getQuantity() == null ||
                order.getQuantity() <= 0) {

            throw new RuntimeException("Invalid order quantity");
        }

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() ->
                        new RuntimeException("Business not found"));

        // LOCK PRODUCT ROW
        Product product = productRepository.findByIdForUpdate(productId)
                .orElseThrow(() ->
                        new RuntimeException("Product not found"));

        if (!product.getBusiness().getId().equals(businessId)) {

            throw new RuntimeException(
                    "Product does not belong to this business");
        }

        // CHECK STOCK
        if (product.getStockQuantity() == null ||
                product.getStockQuantity() < order.getQuantity()) {

            throw new RuntimeException("Insufficient product stock");
        }

        order.setBusiness(business);
        order.setProduct(product);

        // DATABASE PRICE
        order.setUnitPrice(product.getPrice());

        BigDecimal totalAmount = product.getPrice()
                .multiply(BigDecimal.valueOf(order.getQuantity()));

        order.setTotalAmount(totalAmount);

        order.setOrderNumber(
                "SM-" + UUID.randomUUID()
                        .toString()
                        .substring(0, 8)
                        .toUpperCase());

        order.setStatus("PENDING");

        // REDUCE STOCK
        int remainingStock = product.getStockQuantity()
                - order.getQuantity();

        product.setStockQuantity(remainingStock);

        productRepository.save(product);

        return orderRepository.save(order);
    }


    // ==========================================
    // BUSINESS OWNER - GET ALL ORDERS
    // ==========================================

    public List<ShopOrder> getMyOrders(String email) {

        return orderRepository
                .findAllByBusiness_Owner_EmailOrderByCreatedAtDesc(email);
    }


    // ==========================================
    // BUSINESS OWNER - GET SINGLE ORDER
    // ==========================================

    public ShopOrder getOrder(Integer id, String email) {

        return orderRepository
                .findByIdAndBusiness_Owner_Email(id, email)
                .orElseThrow(() ->
                        new RuntimeException("Order not found"));
    }


    // ==========================================
    // CUSTOMER - GET MY PURCHASES
    // ==========================================

    public List<ShopOrder> getCustomerOrders(String email) {

        return orderRepository
                .findAllByCustomerEmailOrderByCreatedAtDesc(email);
    }


    // ==========================================
    // CUSTOMER - TRACK SINGLE ORDER
    // ==========================================

    public ShopOrder getCustomerOrder(Integer id, String email) {

        return orderRepository
                .findByIdAndCustomerEmail(id, email)
                .orElseThrow(() ->
                        new RuntimeException("Order not found"));
    }


    // ==========================================
    // UPDATE ORDER STATUS - BUSINESS OWNER
    // ==========================================

    @Transactional
    public ShopOrder updateStatus(
            Integer id,
            String email,
            String status) {

        if (status == null || status.isBlank()) {

            throw new RuntimeException("Order status is required");
        }

        String newStatus = status.trim().toUpperCase();

        if (!List.of(
                "PENDING",
                "ACCEPTED",
                "REJECTED",
                "PROCESSING",
                "SHIPPED",
                "DELIVERED",
                "CANCELLED"
        ).contains(newStatus)) {

            throw new RuntimeException("Invalid order status");
        }

        // LOCK ORDER ROW
        ShopOrder order = orderRepository
                .findOrderForUpdate(id, email)
                .orElseThrow(() ->
                        new RuntimeException("Order not found"));

        String oldStatus = order.getStatus();

        // PREVENT DUPLICATE STOCK RESTORATION
        if ("CANCELLED".equals(oldStatus) ||
                "REJECTED".equals(oldStatus) ||
                "DELIVERED".equals(oldStatus)) {

            if (oldStatus.equals(newStatus)) {
                return order;
            }

            throw new RuntimeException(
                    "This order is already in a final status");
        }

        // RESTORE STOCK ON CANCEL OR REJECT
        if ("CANCELLED".equals(newStatus) ||
                "REJECTED".equals(newStatus)) {

            restoreProductStock(order);
        }

        order.setStatus(newStatus);

        return orderRepository.save(order);
    }


    // ==========================================
    // RESTORE PRODUCT STOCK
    // ==========================================

    private void restoreProductStock(ShopOrder order) {

        Integer productId = order.getProduct().getId();

        // LOCK PRODUCT ROW
        Product product = productRepository
                .findByIdForUpdate(productId)
                .orElseThrow(() ->
                        new RuntimeException("Product not found"));

        if (product.getStockQuantity() == null) {

            throw new RuntimeException("Product stock is unavailable");
        }

        int restoredStock = product.getStockQuantity()
                + order.getQuantity();

        product.setStockQuantity(restoredStock);

        productRepository.save(product);
    }


    // ==========================================
    // DELETE ORDER - BUSINESS OWNER
    // ==========================================

    @Transactional
    public void deleteOrder(Integer id, String email) {

        // LOCK ORDER ROW
        ShopOrder order = orderRepository
                .findOrderForUpdate(id, email)
                .orElseThrow(() ->
                        new RuntimeException("Order not found"));

        String status = order.getStatus();

        // RESTORE STOCK ONLY FOR ACTIVE ORDERS
        if (!"CANCELLED".equals(status) &&
                !"REJECTED".equals(status) &&
                !"DELIVERED".equals(status)) {

            restoreProductStock(order);
        }

        orderRepository.delete(order);
    }


    // ==========================================
    // TOTAL ORDERS
    // ==========================================

    public long getTotalOrders(String email) {

        return orderRepository
                .countByBusiness_Owner_Email(email);
    }


    // ==========================================
    // PENDING ORDERS
    // ==========================================

    public long getPendingOrders(String email) {

        return orderRepository
                .countByBusiness_Owner_EmailAndStatus(email, "PENDING");
    }


    // ==========================================
    // ACCEPTED ORDERS
    // ==========================================

    public long getAcceptedOrders(String email) {

        return orderRepository
                .countByBusiness_Owner_EmailAndStatus(email, "ACCEPTED");
    }


    // ==========================================
    // DELIVERED ORDERS
    // ==========================================

    public long getDeliveredOrders(String email) {

        return orderRepository
                .countByBusiness_Owner_EmailAndStatus(email, "DELIVERED");
    }


    // ==========================================
    // REVENUE ANALYTICS
    // ==========================================

    @Transactional(readOnly = true)
    public Map<String, Object> getRevenueAnalytics(String email) {

        List<ShopOrder> orders = getMyOrders(email);

        BigDecimal totalRevenue = BigDecimal.ZERO;

        BigDecimal monthlyRevenue = BigDecimal.ZERO;

        long deliveredOrders = 0;

        LocalDate currentDate = LocalDate.now();

        YearMonth currentMonth = YearMonth.from(currentDate);

        int currentYear = currentDate.getYear();

        Map<String, BigDecimal> monthlyBreakdown =
                new LinkedHashMap<>();

        for (int month = 1; month <= 12; month++) {

            String monthName = YearMonth
                    .of(currentYear, month)
                    .getMonth()
                    .name();

            monthlyBreakdown.put(monthName, BigDecimal.ZERO);
        }

        Map<Integer, Map<String, Object>> businessRevenueMap =
                new LinkedHashMap<>();

        for (ShopOrder order : orders) {

            if (order.getStatus() == null ||
                    !order.getStatus().equalsIgnoreCase("DELIVERED")) {

                continue;
            }

            deliveredOrders++;

            BigDecimal amount = order.getTotalAmount() != null
                    ? order.getTotalAmount()
                    : BigDecimal.ZERO;

            totalRevenue = totalRevenue.add(amount);

            LocalDateTime createdAt = order.getCreatedAt();

            if (createdAt != null) {

                YearMonth orderMonth = YearMonth.from(createdAt);

                if (orderMonth.equals(currentMonth)) {

                    monthlyRevenue = monthlyRevenue.add(amount);
                }

                if (createdAt.getYear() == currentYear) {

                    String monthName = orderMonth
                            .getMonth()
                            .name();

                    monthlyBreakdown.put(
                            monthName,
                            monthlyBreakdown.get(monthName).add(amount)
                    );
                }
            }

            Business business = order.getBusiness();

            if (business != null) {

                Integer businessId = business.getId();

                Map<String, Object> businessData =
                        businessRevenueMap.get(businessId);

                if (businessData == null) {

                    businessData = new LinkedHashMap<>();

                    businessData.put("businessId", businessId);

                    businessData.put(
                            "businessName",
                            business.getBusinessName()
                    );

                    businessData.put("revenue", BigDecimal.ZERO);

                    businessRevenueMap.put(
                            businessId,
                            businessData
                    );
                }

                BigDecimal existingRevenue =
                        (BigDecimal) businessData.get("revenue");

                businessData.put(
                        "revenue",
                        existingRevenue.add(amount)
                );
            }
        }

        List<Map<String, Object>> businessWiseRevenue =
                new ArrayList<>(businessRevenueMap.values());

        Map<String, Object> analytics = new LinkedHashMap<>();

        analytics.put("totalRevenue", totalRevenue);

        analytics.put("monthlyRevenue", monthlyRevenue);

        analytics.put("deliveredOrders", deliveredOrders);

        analytics.put("businessWiseRevenue", businessWiseRevenue);

        analytics.put("monthlyBreakdown", monthlyBreakdown);

        analytics.put("currency", "INR");

        return analytics;
    }

}