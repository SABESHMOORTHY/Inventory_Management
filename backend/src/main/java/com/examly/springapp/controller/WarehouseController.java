package com.examly.springapp.controller;

import java.util.ArrayList;
import java.util.LinkedHashMap;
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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.examly.springapp.model.Warehouse;
import com.examly.springapp.service.WarehouseService;

@RestController
@RequestMapping("/warehouses")
@CrossOrigin(origins = "*")
public class WarehouseController {

    @Autowired
    private WarehouseService warehouseService;

    @PostMapping
    public ResponseEntity<?> addWarehouse(@RequestBody Warehouse warehouse) {
        return new ResponseEntity<>(warehouseService.addWarehouse(warehouse), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateWarehouse(@PathVariable Long id, @RequestBody Warehouse warehouse) {
        Warehouse updated = warehouseService.updateWarehouse(id, warehouse);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteWarehouse(@PathVariable Long id) {
        warehouseService.deleteWarehouse(id);
        return ResponseEntity.ok(Map.of("message", "Warehouse deleted"));
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllWarehouses() {
        List<Warehouse> warehouses = warehouseService.getAllWarehouses();
        Map<Long, Integer> stockByWarehouse = warehouseService.getCurrentStockByWarehouse();

        List<Map<String, Object>> enriched = new ArrayList<>();
        for (Warehouse w : warehouses) {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", w.getId());
            row.put("warehouseName", w.getWarehouseName());
            row.put("location", w.getLocation());
            row.put("warehouseCode", w.getWarehouseCode());
            row.put("capacity", w.getCapacity());
            row.put("managerName", w.getManagerName());
            row.put("managerId", w.getManagerId());
            row.put("currentStock", stockByWarehouse.getOrDefault(w.getId(), 0));
            enriched.add(row);
        }
        return ResponseEntity.ok(enriched);
    }

    @PostMapping("/transfer")
    public ResponseEntity<?> transferStock(@RequestBody Map<String, Object> request) {
        warehouseService.transferStockBetweenWarehouses(request);
        return ResponseEntity.ok(Map.of("message", "Stock transfer successful"));
    }
}
