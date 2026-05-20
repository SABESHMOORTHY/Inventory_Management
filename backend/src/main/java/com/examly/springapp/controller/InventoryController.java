package com.examly.springapp.controller;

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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.examly.springapp.dto.InventoryDTO;
import com.examly.springapp.dto.StockAdjustmentRequest;
import com.examly.springapp.model.Inventory;
import com.examly.springapp.model.User;
import com.examly.springapp.service.InventoryService;
import com.examly.springapp.util.PermissionUtil;

@RestController
@RequestMapping("/inventory")
@CrossOrigin(origins = "*")
public class InventoryController {

    @Autowired
    private InventoryService inventoryService;

    @GetMapping("/stock")
    public ResponseEntity<List<InventoryDTO>> getCurrentStock() {
        try {
            List<InventoryDTO> inventory = inventoryService.getCurrentStockLevelsWithDetails();
            return ResponseEntity.ok(inventory);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(null);
        }
    }

    @GetMapping("/stock/raw")
    public ResponseEntity<List<Inventory>> getCurrentStockRaw() {
        try {
            List<Inventory> inventory = inventoryService.getCurrentStockLevels();
            return ResponseEntity.ok(inventory);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(null);
        }
    }

    @GetMapping("/movements")
    public ResponseEntity<List<InventoryDTO>> getStockMovementHistory() {
        try {
            List<InventoryDTO> movements = inventoryService.getStockMovementHistoryWithDetails();
            return ResponseEntity.ok(movements);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(null);
        }
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<InventoryDTO>> getInventoryByProduct(@PathVariable Long productId) {
        try {
            List<InventoryDTO> inventory = inventoryService.getInventoryByProductWithDetails(productId);
            return ResponseEntity.ok(inventory);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(null);
        }
    }

    @GetMapping("/warehouse/{warehouseId}")
    public ResponseEntity<List<InventoryDTO>> getInventoryByWarehouse(@PathVariable Long warehouseId) {
        try {
            List<InventoryDTO> inventory = inventoryService.getInventoryByWarehouseWithDetails(warehouseId);
            return ResponseEntity.ok(inventory);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(null);
        }
    }

    @GetMapping("/low-stock")
    public ResponseEntity<List<InventoryDTO>> getLowStockItems() {
        try

        {
            List<InventoryDTO> lowStockItems = inventoryService.getLowStockItemsWithDetails();
            return ResponseEntity.ok(lowStockItems);
        } catch (Exception e) {
        
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
    }
    }
    @GetMapping("/search")
    public ResponseEntity<List<InventoryDTO>> searchInventory(@RequestParam(required = false) String q) {
        try {
            List<InventoryDTO> results = inventoryService.searchInventoryByProductNameOrCode(q);
            return ResponseEntity.ok(results);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(null);
        }
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getInventorySummary() {
        try {
            Map<String, Object> summary = inventoryService.getInventorySummary();
            return ResponseEntity.ok(summary);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to get inventory summary"));
        }
    }

    @PostMapping("/adjust")
    public ResponseEntity<?> adjustStock(@RequestBody Map<String, Object> request) {
        try {
            System.out.println("Received adjustment request: " + request);

            // Validate required fields
            if (!request.containsKey("productId") || !request.containsKey("quantity")
                    || !request.containsKey("adjustmentType") || !request.containsKey("userId")) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "productId, quantity, adjustmentType, and userId are required"));
            }

            // Check permissions
            Long userId = Long.valueOf(request.get("userId").toString());
            System.out.println("Checking permissions for user ID: " + userId);

            User user = inventoryService.getUserById(userId);
            if (user == null) {
                System.out.println("User not found with ID: " + userId);
                return ResponseEntity.badRequest().body(Map.of("error", "User not found"));
            }

            System.out.println("User found: " + user.getUsername() + " with role: " + user.getRole());

            if (!PermissionUtil.canAdjustStock(user)) {
                System.out.println("User " + user.getUsername() + " does not have permission to adjust stock");
                return ResponseEntity.status(403).body(Map.of("error", "Insufficient permissions to adjust stock"));
            }

            System.out.println("User " + user.getUsername() + " has permission to adjust stock");

            inventoryService.adjustStockLevels(request);
            return ResponseEntity.ok(Map.of("message", "Stock adjusted successfully"));
        } catch (RuntimeException e) {
            System.out.println("Runtime exception: " + e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            System.out.println("General exception: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to adjust stock"));
        }
    }

    @PostMapping("/adjust/dto")
    public ResponseEntity<?> adjustStockWithDTO(@RequestBody StockAdjustmentRequest request) {
        try {
            System.out.println("Received DTO adjustment request for product ID: " + request.getProductId());

            // Validate request
            if (request.getProductId() == null || request.getAdjustmentQuantity() == null ||
                    request.getAdjustmentType() == null) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "productId, adjustmentQuantity, and adjustmentType are required"));
            }

            inventoryService.adjustStockLevels(request);
            return ResponseEntity.ok(Map.of("message", "Stock adjusted successfully"));
        } catch (RuntimeException e) {
            System.out.println("Runtime exception: " + e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            System.out.println("General exception: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to adjust stock"));
        }
    }

@PostMapping("/init")
public ResponseEntity<?> createInitialInventory(@RequestBody Map<String, Object> request) {
try {
if (!request.containsKey("productId") || !request.containsKey("warehouseId")) {
return ResponseEntity.badRequest()
.body(Map.of("error", "productId and warehouseId are required"));
}
Long productId = Long.valueOf(request.get("productId").toString());
Long warehouseId = Long.valueOf(request.get("warehouseId").toString());
Integer initialQuantity = request.containsKey("initialQuantity") && request.get("initialQuantity") != null
? Integer.valueOf(request.get("initialQuantity").toString())
: 0;
Integer minStockLevel = request.containsKey("minStockLevel") && request.get("minStockLevel") != null
? Integer.valueOf(request.get("minStockLevel").toString())
: null;
Integer maxStockLevel = request.containsKey("maxStockLevel") && request.get("maxStockLevel") != null
? Integer.valueOf(request.get("maxStockLevel").toString())
: null;

Inventory created;
if (minStockLevel != null || maxStockLevel != null) {
created = inventoryService.createInitialInventory(productId, warehouseId, initialQuantity,
minStockLevel, maxStockLevel);
} else {
created = inventoryService.createInitialInventory(productId, warehouseId, initialQuantity);
}
return ResponseEntity.status(HttpStatus.CREATED).body(created);
} catch (RuntimeException e) {

return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
}catch(

    Exception e)
{return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error","Failed to create initial inventory"));}}

@PutMapping("/{productId}/warehouse/{warehouseId}/min-stock")
public ResponseEntity<?> updateMinStockLevel(
@PathVariable Long productId,
@PathVariable Long warehouseId,
@RequestBody Map<String, Integer> request) {
try {
Integer minStockLevel = request.get("minStockLevel");
if (minStockLevel == null) {
return ResponseEntity.badRequest()
.body(Map.of("error", "minStockLevel is required"));
}

Inventory updated = inventoryService.updateMinStockLevel(productId, warehouseId, minStockLevel);
return ResponseEntity.ok(updated);
} catch (RuntimeException e) {
return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
} catch (Exception e) {

return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
.body(Map.of("error", "Failed to update minimum stock level"));
}

}

@PutMapping("/{productId}/warehouse/{warehouseId}/max-stock")
public ResponseEntity<?> updateMaxStockLevel(
@PathVariable Long productId,
@PathVariable Long warehouseId,
@RequestBody Map<String, Integer> request) {
try {
Integer maxStockLevel = request.get("maxStockLevel");
if (maxStockLevel == null) {
return ResponseEntity.badRequest()
.body(Map.of("error", "maxStockLevel is required"));
}

Inventory updated = inventoryService.updateMaxStockLevel(productId, warehouseId, maxStockLevel);
return ResponseEntity.ok(updated);
} catch (RuntimeException e) {
return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
} catch (Exception e) {
return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
.body(Map.of("error", "Failed to update maximum stock level"));
}
}

@GetMapping("/product/{productId}/total-stock")
public ResponseEntity<Map<String, Object>> getTotalStockForProduct(@PathVariable Long productId) {
try {
Integer totalStock = inventoryService.getTotalStockForProduct(productId);
return ResponseEntity.ok(Map.of("productId", productId, "totalStock", totalStock));
} catch (Exception e) {
return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
.body(Map.of("error", "Failed to get total stock"));
}
}

@PutMapping("/update")
public ResponseEntity<?> updateInventory(@RequestBody Map<String, Object> request) {
try {
System.out.println("Received update request: " + request);

// Validate required fields
if (!request.containsKey("inventoryId") || !request.containsKey("quantity")
|| !request.containsKey("userId")) {
return ResponseEntity.badRequest()
.body(Map.of("error", "inventoryId, quantity, and userId are required"));
}
// Check permissions
Long userId = Long.valueOf(request.get("userId").toString());
User user = inventoryService.getUserById(userId);
if (user == null) {
return ResponseEntity.badRequest().body(Map.of("error", "User not found"));
}

if (!PermissionUtil.canEditInventory(user)) {
return ResponseEntity.status(403).body(Map.of("error", "Insufficient permissions to edit inventory"));
}

Long inventoryId = Long.valueOf(request.get("inventoryId").toString());
Integer quantity = Integer.valueOf(request.get("quantity").toString());

// Handle minStockLevel - only convert if it exists and is not null
Integer minStockLevel = null;
if (request.containsKey("minStockLevel") && request.get("minStockLevel") != null) {
try {
minStockLevel = Integer.valueOf(request.get("minStockLevel").toString());
} catch (NumberFormatException e) {
return ResponseEntity.badRequest().body(Map.of("error", "Invalid minStockLevel format"));
}
}

// Handle maxStockLevel - only convert if it exists and is not null
Integer maxStockLevel = null;
if (request.containsKey("maxStockLevel") && request.get("maxStockLevel") != null) {
try {
maxStockLevel = Integer.valueOf(request.get("maxStockLevel").toString());
} catch (NumberFormatException e) {
return ResponseEntity.badRequest().body(Map.of("error", "Invalid maxStockLevel format"));
}
}

inventoryService.updateInventoryDirectly(inventoryId, quantity, minStockLevel, maxStockLevel);
return ResponseEntity.ok(Map.of("message", "Inventory updated successfully"));
} catch (RuntimeException e) {
System.out.println("Runtime exception: " + e.getMessage());
return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
} catch (Exception e) {
System.out.println("General exception: " + e.getMessage());
return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
.body(Map.of("error", "Failed to update inventory"));
}
}

@DeleteMapping("/{inventoryId}")
public ResponseEntity<?> deleteInventory(@PathVariable Long inventoryId) {
try {
inventoryService.deleteInventoryById(inventoryId);
return ResponseEntity.ok(Map.of("message", "Inventory record deleted successfully"));
} catch (RuntimeException e) {
return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
} catch (Exception e) {
return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
.body(Map.of("error", "Failed to delete inventory record"));
}
}
}
