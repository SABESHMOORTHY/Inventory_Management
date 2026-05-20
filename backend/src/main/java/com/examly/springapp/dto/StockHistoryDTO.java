package com.examly.springapp.dto;

import java.time.LocalDateTime;

import com.examly.springapp.model.StockHistory.AdjustmentType;

public class StockHistoryDTO {
private Long id;
private Long productId;
private String productName;
private String productCode;
private Long warehouseId;
private String warehouseName;
private String warehouseLocation;
private Integer adjustmentQuantity;
private AdjustmentType adjustmentType;
private LocalDateTime timestamp;
private Integer previousQuantity;
private Integer newQuantity;
private String reference;
private String notes;

// Default constructor
public StockHistoryDTO() {
}

// Constructor with all fields
public StockHistoryDTO(Long id, Long productId, String productName, String productCode, Long warehouseId,
String warehouseName, String warehouseLocation, Integer adjustmentQuantity, AdjustmentType adjustmentType,
LocalDateTime timestamp, Integer previousQuantity, Integer newQuantity, String reference, String notes) {
this.id = id;
this.productId = productId;
this.productName = productName;
this.productCode = productCode;
this.warehouseId = warehouseId;
this.warehouseName = warehouseName;
this.warehouseLocation = warehouseLocation;
this.adjustmentQuantity = adjustmentQuantity;
this.adjustmentType = adjustmentType;
this.timestamp = timestamp;
this.previousQuantity = previousQuantity;
this.newQuantity = newQuantity;
this.reference = reference;
this.notes = notes;
}

// Getters and Setters
public Long getId() {
return id;
}

public void setId(Long id) {
this.id = id;
}

public Long getProductId() {
return productId;
}

public void setProductId(Long productId) {
this.productId = productId;
}

public String getProductName() {
return productName;
}

public void setProductName(String productName) {
this.productName = productName;
}

public String getProductCode() {
return productCode;
}

public void setProductCode(String productCode) {
this.productCode = productCode;
}

public Long getWarehouseId() {
return warehouseId;
}

public void setWarehouseId(Long warehouseId) {
this.warehouseId = warehouseId;
}

public String getWarehouseName() {
return warehouseName;
}

public void setWarehouseName(String warehouseName) {
this.warehouseName = warehouseName;
}

public String getWarehouseLocation() {
return warehouseLocation;
}

public void setWarehouseLocation(String warehouseLocation) {
this.warehouseLocation = warehouseLocation;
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

public LocalDateTime getTimestamp() {
return timestamp;
}

public void setTimestamp(LocalDateTime timestamp) {
this.timestamp = timestamp;
}

public Integer getPreviousQuantity() {
return previousQuantity;
}

public void setPreviousQuantity(Integer previousQuantity) {
this.previousQuantity = previousQuantity;
}

public Integer getNewQuantity() {
return newQuantity;
}

public void setNewQuantity(Integer newQuantity) {
this.newQuantity = newQuantity;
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
