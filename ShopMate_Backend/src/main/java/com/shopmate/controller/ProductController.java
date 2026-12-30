
package com.shopmate.controller;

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

import com.shopmate.entity.Business;
import com.shopmate.entity.Product;
import com.shopmate.entity.User;
import com.shopmate.repository.BusinessRepository;
import com.shopmate.repository.ProductRepository;
import com.shopmate.service.ProductService;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
public class ProductController {

    private final ProductService productService;
    private final ProductRepository productRepository;
    private final BusinessRepository businessRepository;

    public ProductController(
            ProductService productService,
            ProductRepository productRepository,
            BusinessRepository businessRepository) {

        this.productService = productService;
        this.productRepository = productRepository;
        this.businessRepository = businessRepository;
    }

    // Add Product - BUSINESS_OWNER only
    @PostMapping("/add")
    public ResponseEntity<?> addProduct(
            @RequestParam Integer businessId,
            @AuthenticationPrincipal User user,
            @RequestBody Product product) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!"BUSINESS_OWNER".equals(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only business owners can add products");
        }

        Business business = businessRepository.findById(businessId)
                .orElse(null);

        if (business == null) {
            return ResponseEntity.notFound().build();
        }

        if (!business.getOwner().getEmail()
                .equalsIgnoreCase(user.getEmail())) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You cannot add products to this business");
        }

        product.setBusiness(business);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productService.addProduct(product));
    }

    // Get All Products - CUSTOMER and BUSINESS_OWNER
    @GetMapping("/all")
    public ResponseEntity<?> getAllProducts(
            @AuthenticationPrincipal User user) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        return ResponseEntity.ok(productService.getAllProducts());
    }

    // Get Product By ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getProductById(
            @PathVariable Integer id,
            @AuthenticationPrincipal User user) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        return ResponseEntity.ok(
                productService.getProductById(id));
    }

    // Get My Products - BUSINESS_OWNER only
    @GetMapping("/my-products")
    public ResponseEntity<?> getMyProducts(
            @AuthenticationPrincipal User user) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!"BUSINESS_OWNER".equals(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only business owners can view their products");
        }

        return ResponseEntity.ok(
                productRepository.findAllByBusiness_Owner_Email(
                        user.getEmail()));
    }

    // Get Products By Business
    @GetMapping("/business/{businessId}")
    public ResponseEntity<?> getProductsByBusiness(
            @PathVariable Integer businessId,
            @AuthenticationPrincipal User user) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        return ResponseEntity.ok(
                productService.getProductsByBusiness(businessId));
    }

    // Update Product - BUSINESS_OWNER only
    @PutMapping("/update/{id}")
    public ResponseEntity<?> updateProduct(
            @PathVariable Integer id,
            @AuthenticationPrincipal User user,
            @RequestBody Product updatedProduct) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!"BUSINESS_OWNER".equals(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only business owners can update products");
        }

        Product existing = productRepository.findById(id)
                .orElse(null);

        if (existing == null) {
            return ResponseEntity.notFound().build();
        }

        if (!existing.getBusiness().getOwner().getEmail()
                .equalsIgnoreCase(user.getEmail())) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You cannot update this product");
        }

        // Prevent changing product ownership
        updatedProduct.setBusiness(existing.getBusiness());

        return ResponseEntity.ok(
                productService.updateProduct(id, updatedProduct));
    }

    // Delete Product - BUSINESS_OWNER only
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteProduct(
            @PathVariable Integer id,
            @AuthenticationPrincipal User user) {

        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!"BUSINESS_OWNER".equals(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only business owners can delete products");
        }

        Product existing = productRepository.findById(id)
                .orElse(null);

        if (existing == null) {
            return ResponseEntity.notFound().build();
        }

        if (!existing.getBusiness().getOwner().getEmail()
                .equalsIgnoreCase(user.getEmail())) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You cannot delete this product");
        }

        productService.deleteProduct(id);

        return ResponseEntity.ok("Product deleted successfully");
    }
}
