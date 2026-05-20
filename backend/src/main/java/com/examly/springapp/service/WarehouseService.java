package com.examly.springapp.service;
import com.examly.springapp.model.Warehouse;
import com.examly.springapp.repository.WarehouseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Service
public class WarehouseService {
    @Autowired private WarehouseRepository warehouseRepository;
    
    public Warehouse addWarehouse(Warehouse warehouse) { return warehouseRepository.save(warehouse); }
    public Warehouse updateWarehouse(Long id, Warehouse warehouse) {
        warehouse.setId(id); return warehouseRepository.save(warehouse);
    }
    public void deleteWarehouse(Long id) { warehouseRepository.deleteById(id); }
    public List<Warehouse> getAllWarehouses() { return warehouseRepository.findAll(); }
    public Map<Long, Integer> getCurrentStockByWarehouse() { return new HashMap<>(); }
    public void transferStockBetweenWarehouses(Map<String, Object> request) { }
}
