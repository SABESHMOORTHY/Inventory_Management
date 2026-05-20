package com.examly.springapp.model;
import jakarta.persistence.*;

@Entity
public class Warehouse {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    private String warehouseName;
    private String location;
    private String warehouseCode;
    private Integer capacity;
    private String managerName;
    private Long managerId;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getWarehouseName() { return warehouseName; }
    public void setWarehouseName(String warehouseName) { this.warehouseName = warehouseName; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getWarehouseCode() { return warehouseCode; }
    public void setWarehouseCode(String warehouseCode) { this.warehouseCode = warehouseCode; }
    public Integer getCapacity() { return capacity; }
    public void setCapacity(Integer capacity) { this.capacity = capacity; }
    public String getManagerName() { return managerName; }
    public void setManagerName(String managerName) { this.managerName = managerName; }
    public Long getManagerId() { return managerId; }
    public void setManagerId(Long managerId) { this.managerId = managerId; }
}
