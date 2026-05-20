package com.examly.springapp.service;
import com.examly.springapp.model.User;
import com.examly.springapp.model.UserRole;
import com.examly.springapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AuthService {
    @Autowired private UserRepository userRepository;
    
    public User register(User user) { return userRepository.save(user); }
    public User login(String username, String password) {
        return userRepository.findAll().stream()
                .filter(u -> u.getUsername().equals(username) && u.getPassword().equals(password))
                .findFirst().orElse(null);
    }
    public boolean resetPassword(String username, String newPassword) {
        User user = userRepository.findAll().stream()
                .filter(u -> u.getUsername().equals(username)).findFirst().orElse(null);
        if (user != null) { user.setPassword(newPassword); userRepository.save(user); return true; }
        return false;
    }
    public User getUserById(Long id) { return userRepository.findById(id).orElse(null); }
    public List<User> getAllUsers() { return userRepository.findAll(); }
    public User assignRoleToUser(Long adminId, Long targetId, UserRole role) {
        User target = userRepository.findById(targetId).orElseThrow(() -> new RuntimeException("User not found"));
        target.setRole(role);
        return userRepository.save(target);
    }
    public User updateUserRole(Long adminId, Long targetId, UserRole role) {
        return assignRoleToUser(adminId, targetId, role);
    }
}
