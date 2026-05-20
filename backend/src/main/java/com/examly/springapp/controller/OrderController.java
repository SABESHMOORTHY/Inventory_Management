// package com.examly.springapp.controller;

// import java.util.List;
// import java.util.Map;

// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.http.HttpStatus;
// import org.springframework.http.ResponseEntity;
// import org.springframework.web.bind.annotation.CrossOrigin;
// import org.springframework.web.bind.annotation.DeleteMapping;
// import org.springframework.web.bind.annotation.GetMapping;
// import org.springframework.web.bind.annotation.PathVariable;
// import org.springframework.web.bind.annotation.PostMapping;
// import org.springframework.web.bind.annotation.PutMapping;
// import org.springframework.web.bind.annotation.RequestBody;
// import org.springframework.web.bind.annotation.RequestMapping;
// import org.springframework.web.bind.annotation.RequestParam;
// import org.springframework.web.bind.annotation.RestController;

// import com.examly.springapp.model.Order;
// import com.examly.springapp.service.OrderService;

// @RestController
// @RequestMapping("/orders")
// @CrossOrigin(origins = "*")
// public class OrderController {

//     @Autowired
//     private OrderService orderService;

//     // 1. Sales Order Creation
//     @PostMapping("/sales")
//     public ResponseEntity<?> createSalesOrder(@RequestBody Order order) {
//         try {
//             Order createdOrder = orderService.createSalesOrder(order);
//             return new ResponseEntity<>(createdOrder, HttpStatus.CREATED);
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                     .body(Map.of("error", "Failed to create sales order: " + e.getMessage()));
//         }
//     }

//     // 2. Purchase Order Creation
//     @PostMapping("/purchase")
//     public ResponseEntity<?> createPurchaseOrder(@RequestBody Order order) {
//         try {
//             Order createdOrder = orderService.createPurchaseOrder(order);
//             return new ResponseEntity<>(createdOrder, HttpStatus.CREATED);
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                     .body(Map.of("error", "Failed to create purchase order: " + e.getMessage()));
//         }
//     }

//     // 3. Purchase Order Creation based on Reorder Points
//     @PostMapping("/purchase/reorder-point")
//     public ResponseEntity<?> createReorderPointPurchaseOrder(@RequestBody Map<String, Object> request) {
//         try {
//             Long supplierId = Long.valueOf(request.get("supplierId").toString());
//             String supplierName = request.get("supplierName").toString();
//             String reorderReason = request.get("reorderReason").toString();

//             Order createdOrder = orderService.createReorderPointPurchaseOrder(supplierId, supplierName, reorderReason);
//             return new ResponseEntity<>(createdOrder, HttpStatus.CREATED);
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                     .body(Map.of("error", "Failed to create reorder point purchase order: " + e.getMessage()));
//         }
//     }

//     // 4. Order Tracking - Get All Orders
//     @GetMapping
//     public ResponseEntity<List<Order>> getAllOrders() {
//         try {
//             List<Order> orders = orderService.getAllOrders();
//             return ResponseEntity.ok(orders);
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
//         }
//     }

//     // 5. Order Tracking - Get Order by ID
//     @GetMapping("/{id}")
//     public ResponseEntity<Order> getOrderById(@PathVariable Long id) {
//         try {
//             Order order = orderService.getOrderById(id);
//             if (order != null) {
//                 return ResponseEntity.ok(order);
//             } else {
//                 return ResponseEntity.notFound().build();
//             }
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
//         }
//     }

//     // 6. Order Tracking - Get Orders by Status
//     @GetMapping("/status/{status}")
//     public ResponseEntity<List<Order>> getOrdersByStatus(@PathVariable String status) {
//         try {
//             List<Order> orders = orderService.getOrdersByStatus(status);
//             return ResponseEntity.ok(orders);
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
//         }
//     }

//     // 7. Order Tracking - Get Orders by Type
//     @GetMapping("/type/{orderType}")
//     public ResponseEntity<List<Order>> getOrdersByType(@PathVariable String orderType) {
//         try {
//             List<Order> orders = orderService.getOrdersByType(orderType);
//             return ResponseEntity.ok(orders);
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
//         }
//     }

//     // 8. Order Tracking - Get Orders by User
//     @GetMapping("/user/{userId}")
//     public ResponseEntity<List<Order>> getOrdersByUserId(@PathVariable Long userId) {
//         try {
//             List<Order> orders = orderService.getOrdersByUserId(userId);
//             return ResponseEntity.ok(orders);
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
//         }
//     }

//     // 9. Order Tracking - Search Orders
//     @GetMapping("/search")
//     public ResponseEntity<List<Order>> searchOrders(@RequestParam String q) {
//         try {
//             List<Order> orders = orderService.searchOrders(q);
//             return ResponseEntity.ok(orders);
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
//         }
//     }

//     // 10. Order Status Management
//     @PutMapping("/{id}/status")
//     public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, @RequestBody Map<String, String> request) {
//         try {
//             String status = request.get("status");
//             if (status == null) {
//                 return ResponseEntity.badRequest().body(Map.of("error", "Status is required"));
//             }
//             Order updatedOrder = orderService.updateOrderStatus(id, status);
//             return ResponseEntity.ok(updatedOrder);
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                     .body(Map.of("error", "Failed to update order status: " + e.getMessage()));
//         }
//     }

//     // 11. Invoice Generation
//     @PostMapping("/{id}/generate-invoice")
//     public ResponseEntity<?> generateInvoice(@PathVariable Long id) {
//         try {
//             Order order = orderService.getOrderById(id);
//             if (order == null) {
//                 return ResponseEntity.notFound().build();
//             }

//             Order updatedOrder = orderService.generateInvoice(order);
//             return ResponseEntity.ok(updatedOrder);
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                     .body(Map.of("error", "Failed to generate invoice: " + e.getMessage()));
//         }
//     }

//     // 12. Invoice Status Management
//     @PutMapping("/{id}/invoice-status")
//     public ResponseEntity<?> updateInvoiceStatus(@PathVariable Long id, @RequestBody Map<String, String> request) {
//         try {
//             String invoiceStatus = request.get("invoiceStatus");
//             if (invoiceStatus == null) {
//                 return ResponseEntity.badRequest().body(Map.of("error", "Invoice status is required"));
//             }
//             Order updatedOrder = orderService.updateInvoiceStatus(id, invoiceStatus);
//             return ResponseEntity.ok(updatedOrder);
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                     .body(Map.of("error", "Failed to update invoice status: " + e.getMessage()));
//         }
//     }

//     // 13. Order Update
//     @PutMapping("/{id}")
//     public ResponseEntity<?> updateOrder(@PathVariable Long id, @RequestBody Order orderDetails) {
//         try {
//             Order existingOrder = orderService.getOrderById(id);
//             if (existingOrder == null) {
//                 return ResponseEntity.notFound().build();
//             }

//             // Update fields
//             if (orderDetails.getCustomerName() != null) {
//                 existingOrder.setCustomerName(orderDetails.getCustomerName());
//             }
//             if (orderDetails.getSupplierName() != null) {
//                 existingOrder.setSupplierName(orderDetails.getSupplierName());
//             }
//             if (orderDetails.getNotes() != null) {
//                 existingOrder.setNotes(orderDetails.getNotes());
//             }
//             if (orderDetails.getExpectedDeliveryDate() != null) {
//                 existingOrder.setExpectedDeliveryDate(orderDetails.getExpectedDeliveryDate());
//             }
//             if (orderDetails.getTotalAmount() != null) {
//                 existingOrder.setTotalAmount(orderDetails.getTotalAmount());
//             }

//             existingOrder.setUpdatedAt(java.time.LocalDateTime.now());

//             // Use the new saveOrder method to save the order
//             Order updatedOrder = orderService.saveOrder(existingOrder);

//             return ResponseEntity.ok(updatedOrder);
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                     .body(Map.of("error", "Failed to update order: " + e.getMessage()));
//         }
//     }

//     // 14. Order Deletion
//     @DeleteMapping("/{id}")
//     public ResponseEntity<?> deleteOrder(@PathVariable Long id) {
//         try {
//             orderService.deleteOrder(id);
//             return ResponseEntity.ok(Map.of("message", "Order deleted successfully"));
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                     .body(Map.of("error", "Failed to delete order: " + e.getMessage()));
//         }
//     }

//     // 15. Get Order Statistics
//     @GetMapping("/statistics")
//     public ResponseEntity<Map<String, Object>> getOrderStatistics() {
//         try {
//             List<Order> allOrders = orderService.getAllOrders();

//             long totalOrders = allOrders.size();
//             long pendingOrders = allOrders.stream().filter(o -> "PENDING".equals(o.getStatus())).count();
//             long completedOrders = allOrders.stream().filter(o -> "COMPLETED".equals(o.getStatus())).count();
//             long cancelledOrders = allOrders.stream().filter(o -> "CANCELLED".equals(o.getStatus())).count();

//             double totalRevenue = allOrders.stream()
//                     .filter(o -> "SALES".equals(o.getOrderType()) && "COMPLETED".equals(o.getStatus()))
//                     .mapToDouble(o -> o.getTotalAmount() != null ? o.getTotalAmount() : 0.0)
//                     .sum();

//             Map<String, Object> stats = Map.of(
//                     "totalOrders", totalOrders,
//                     "pendingOrders", pendingOrders,
//                     "completedOrders", completedOrders,
//                     "cancelledOrders", cancelledOrders,
//                     "totalRevenue", totalRevenue);

//             return ResponseEntity.ok(stats);
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                     .body(Map.of("error", "Failed to get order statistics: " + e.getMessage()));
//         }
//     }

//     // 16. Check Product Usage in Orders
//     @GetMapping("/check-product-usage/{productId}")
//     public ResponseEntity<Map<String, Object>> checkProductUsageInOrders(@PathVariable Long productId) {
//         try {
//             long activeOrders = orderService.countActiveOrdersByProduct(productId);
//             return ResponseEntity.ok(Map.of(
//                     "productId", productId,
//                     "activeOrders", activeOrders,
//                     "message", activeOrders > 0 ? "Product is used in " + activeOrders + " active order(s)"
//                             : "Product is not used in any active orders"));
//         } catch (Exception e) {
//             return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                     .body(Map.of("error", "Failed to check product usage: " + e.getMessage()));
//         }
//     }
// }
