package com.examly.springapp.dto;

import com.examly.springapp.model.StockHistory.AdjustmentType;
import jakarta.validation.constraints.NotNull;

public class StockAdjustmentRequest {
@NotNull(message = "Product ID is required")
private Long productId;

@NotNull(message = "Warehouse ID is required")
private Long warehouseId;

@NotNull(message = "Adjustment quantity is required")
private Integer adjustmentQuantity;

@NotNull(message = "Adjustment type is required")
private AdjustmentType adjustmentType;

private String reference;

private String notes;

// Default constructor
public StockAdjustmentRequest() {
}

// Constructor with all fields
public StockAdjustmentRequest(Long productId, Long warehouseId, Integer adjustmentQuantity, 
AdjustmentType adjustmentType, String reference, String notes) {
this.productId = productId;
this.warehouseId = warehouseId;
this.adjustmentQuantity = adjustmentQuantity;
this.adjustmentType = adjustmentType;
this.reference = reference;
this.notes = notes;
}

// Getters and Setters
public Long getProductId() {
return productId;
}

public void setProductId(Long productId) {
this.productId = productId;
}

public Long getWarehouseId() {
return warehouseId;
}

public void setWarehouseId(Long warehouseId) {
this.warehouseId = warehouseId;
}

public Integer getAdjustmentQuantity() {
return adjustmentQuantity;
}

public void setAdjustmentQuantity(Integer adjustmentQuantity) {
this.adjustmentQuantity = adjustmentQuantity;
}

public AdjustmentType getAdjustmentType() {
return adjustmentType;
}

public void setAdjustmentType(AdjustmentType adjustmentType) {
this.adjustmentType = adjustmentType;
}

public String getReference() {
return reference;
}

public void setReference(String reference) {
this.reference = reference;
}

public String getNotes() {
return notes;
}

public void setNotes(String notes) {
this.notes = notes;
}
}
