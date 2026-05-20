package com.examly.springapp.service;
import com.examly.springapp.model.Product;
import com.examly.springapp.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class ProductService {
    @Autowired private ProductRepository productRepository;
    
    public Product saveProduct(Product product) { return productRepository.save(product); }
    public List<Product> getAllProducts() { return productRepository.findAll(); }
    public Product updateQuantity(Long id, Integer quantity) {
        Product p = productRepository.findById(id).orElseThrow();
        p.setQuantity(quantity); return productRepository.save(p);
    }
    public void deleteProduct(Long id) { productRepository.deleteById(id); }
    public Map<String, String> cascadeDeleteProduct(Long id) {
        productRepository.deleteById(id);
        return Map.of("message", "Deleted");
    }
}
