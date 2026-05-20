package com.examly.springapp.controller;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.examly.springapp.model.Supplier;
import com.examly.springapp.service.SupplierService;

import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/suppliers")
@CrossOrigin(origins = { "*",
        "http://localhost:8081" })
public class SupplierController {

    @Autowired
    private SupplierService supplierService;

    @PostMapping
    public ResponseEntity<?> addSupplier(@RequestBody Supplier supplier) {
        Supplier saved = supplierService.addSupplierInfo(supplier);
        return new ResponseEntity<>(mapSupplier(saved), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateSupplier(@PathVariable Long id, @RequestBody Supplier supplier) {
        Supplier updated = supplierService.updateSupplier(id, supplier);
        return ResponseEntity.ok(mapSupplier(updated));
    }

    // @DeleteMapping("/{id}")
    // public ResponseEntity<?> deleteSupplier(@PathVariable Long id) {
    // supplierService.deleteSupplierInfo(id);
    // return ResponseEntity.ok(Map.of("message", "Supplier deleted successfully"));
    // }
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteSupplier(@PathVariable Long id) {
        try {
            supplierService.deleteSupplierInfo(id);
            return ResponseEntity.ok(Map.of("message", "Supplier deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to delete supplier: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllSuppliers() {
        List<Supplier> suppliers = supplierService.getAllSuppliers();
        List<Map<String, Object>> response = new ArrayList<>();
        for (Supplier s : suppliers) {
            response.add(mapSupplier(s));
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getSupplierById(@PathVariable Long id) {
        return supplierService.getSupplierDetails(id)
                .map(s -> ResponseEntity.ok(mapSupplier(s)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Supplier not found")));
    }

    @PostMapping("/{supplierId}/products")
    public ResponseEntity<?> associateProducts(@PathVariable Long supplierId,
            @RequestBody Map<String, Object> payload) {
        Object ids = payload.get("productIds");
        if (!(ids instanceof List<?> list)) {
            return ResponseEntity.badRequest().body(Map.of("error", "productIds must be an array"));
        }
        List<Long> productIds = new ArrayList<>();
        for (Object o : list) {
            try {
                productIds.add(Long.valueOf(o.toString()));
            } catch (Exception ignored) {
            }
        }
        supplierService.setSupplierProducts(supplierId, productIds);
        return ResponseEntity.ok(Map.of("message", "Products associated successfully"));
    }

    @GetMapping("/{supplierId}/products")
    public ResponseEntity<?> getSupplierProducts(@PathVariable Long supplierId) {
        return ResponseEntity.ok(Map.of("products", supplierService.getSupplierProducts(supplierId)));
    }

    private Map<String, Object> mapSupplier(Supplier s) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", s.getId());
        m.put("supplierCode", "SUP-" + s.getId());
        m.put("name", s.getSupplierName());
        m.put("email", s.getEmail());
        m.put("phone", s.getPhone());
        m.put("address", s.getAddress());
        m.put("status", "ACTIVE");
        m.put("totalOrders", 0);
        return m;
    }
}
