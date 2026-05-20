package com.examly.springapp.controller;

import com.examly.springapp.model.Product;
import com.examly.springapp.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
// import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.util.*;

@RestController
@RequestMapping("/products")
@CrossOrigin(origins = "*")
public class ProductController {
    @Autowired
    private ProductService service;

    @PostMapping
    public ResponseEntity<?> createProduct(@Valid @RequestBody Product product) {
        try {
            Product saved = service.saveProduct(product);
            return new ResponseEntity<>(saved, HttpStatus.CREATED);
        } catch (Exception e) {

            return ResponseEntity.badRequest().body(Map.of("error", "Invalid product data"));
        }
    }

    @GetMapping
    public ResponseEntity<List<Product>> getAll() {
        List<Product> products = service.getAllProducts();
        return ResponseEntity.ok(products);
    }

    @PutMapping("/{id}/quantity")
    public ResponseEntity<?> updateQuantity(@PathVariable Long id, @RequestBody Product product) {
        if (product.getQuantity() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Quantity is required"));
        }

        if (product.getQuantity() < 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Quantity must be zero or positive"));
        }

        try {
            Product updated = service.updateQuantity(id, product.getQuantity());

            if (product.getName() != null) {
                updated.setName(product.getName());
            }
            if (product.getDescription() != null) {
                updated.setDescription(product.getDescription());
            }

            Product saved = service.saveProduct(updated);
            return ResponseEntity.ok(saved);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Product not found"));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id) {
        try {
            service.deleteProduct(id);
            return ResponseEntity.ok(Map.of("message", "Product deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Product not found"));
        }
    }

    @DeleteMapping("/{id}/cascade-delete")
    public ResponseEntity<?> cascadeDeleteProduct(@PathVariable Long id) {
        try {
            service.cascadeDeleteProduct(id);
            return ResponseEntity.ok(Map.of("message", "Product and all related data deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to delete product: " + e.getMessage()));
        }
    }
}
