package com.examly.springapp.controller;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.examly.springapp.dto.StockHistoryDTO;
import com.examly.springapp.dto.StockAdjustmentRequest;
import com.examly.springapp.model.StockHistory;
import com.examly.springapp.service.StockHistoryService;

@RestController
@RequestMapping("/stock-history")
@CrossOrigin(origins = { "*",
        "http://localhost:3000", "*" })
public class StockHistoryController {

    @Autowired
    private StockHistoryService stockHistoryService;

    @GetMapping
    public ResponseEntity<List<StockHistoryDTO>> getAllStockHistory() {
        try {
            List<StockHistoryDTO> stockHistory = stockHistoryService.getAllStockHistoryWithDetails();
            return ResponseEntity.ok(stockHistory);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<StockHistoryDTO>> getStockHistoryByProduct(@PathVariable Long productId) {
        try {
            List<StockHistoryDTO> stockHistory = stockHistoryService.getStockHistoryByProductWithDetails(productId);
            return ResponseEntity.ok(stockHistory);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @GetMapping("/warehouse/{warehouseId}")
    public ResponseEntity<List<StockHistoryDTO>> getStockHistoryByWarehouse(@PathVariable Long warehouseId) {
        try {
            List<StockHistoryDTO> stockHistory = stockHistoryService.getStockHistoryByWarehouseWithDetails(warehouseId);
            return ResponseEntity.ok(stockHistory);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @GetMapping("/date-range")
    public ResponseEntity<List<StockHistoryDTO>> getStockHistoryByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        try {
            List<StockHistoryDTO> stockHistory = stockHistoryService.getStockHistoryByDateRangeWithDetails(startDate,
                    endDate);
            return ResponseEntity.ok(stockHistory);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> getStockHistoryAnalytics(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        try {
            Map<String, Object> analytics = stockHistoryService.getStockHistoryAnalytics(startDate, endDate);
            return ResponseEntity.ok(analytics);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @GetMapping("/movement-summary")
    public ResponseEntity<Map<String, Object>> getStockMovementSummary(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(defaultValue = "day") String timeframe) {
        try {
            Map<String, Object> summary = stockHistoryService.getStockMovementSummaryByDate(startDate, endDate,
                    timeframe);
            return ResponseEntity.ok(summary);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @PostMapping("/record")
    public ResponseEntity<StockHistory> recordStockAdjustment(@RequestBody StockAdjustmentRequest request) {
        try {
            StockHistory stockHistory = stockHistoryService.recordStockAdjustment(
                    request.getProductId(),
                    request.getWarehouseId(),
                    request.getAdjustmentQuantity(),
                    request.getAdjustmentType(),
                    request.getReference(),
                    request.getNotes());

            return ResponseEntity.ok(stockHistory);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @GetMapping("/items")
    public ResponseEntity<List<Map<String, Object>>> getStockHistoryItems() {
        try {
            List<Map<String, Object>> items = stockHistoryService.getStockHistoryItems();
            return ResponseEntity.ok(items);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    /**
     * Delete stock history record by ID
     * Accessible by admin and inventory managers for stock adjustment management
     * 
     * @param id The ID of the stock history record to delete
     * @return ResponseEntity with success message or error
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteStockHistory(@PathVariable Long id) {
        try {
            // Check if stock history record exists before deletion
            stockHistoryService.getStockHistoryById(id);

            // Delete the stock history record
            stockHistoryService.deleteStockHistory(id);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Stock history record deleted successfully");
            response.put("deletedId", id.toString());

            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Stock history record not found");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to delete stock history record");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }
}
