package com.examly.springapp.service;
import com.examly.springapp.model.Supplier;
import com.examly.springapp.repository.SupplierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class SupplierService {
    @Autowired private SupplierRepository supplierRepository;
    
    public Supplier addSupplierInfo(Supplier supplier) { return supplierRepository.save(supplier); }
    public Supplier updateSupplier(Long id, Supplier supplier) { 
        supplier.setId(id); return supplierRepository.save(supplier); 
    }
    public void deleteSupplierInfo(Long id) { supplierRepository.deleteById(id); }
    public List<Supplier> getAllSuppliers() { return supplierRepository.findAll(); }
    public Optional<Supplier> getSupplierDetails(Long id) { return supplierRepository.findById(id); }
    public void setSupplierProducts(Long supplierId, List<Long> productIds) { }
    public List<Long> getSupplierProducts(Long supplierId) { return List.of(); }
}
