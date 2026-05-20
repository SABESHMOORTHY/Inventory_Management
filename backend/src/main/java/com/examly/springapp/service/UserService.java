package com.examly.springapp.service;
import com.examly.springapp.dto.UserDTO;
import com.examly.springapp.model.User;
import com.examly.springapp.model.UserRole;
import com.examly.springapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class UserService {
    @Autowired private UserRepository userRepository;
    
    public void deleteUser(Long userId, User currentUser) { userRepository.deleteById(userId); }
    public void toggleUserStatus(Long userId, User currentUser) {
        User u = userRepository.findById(userId).orElseThrow();
        u.setEnabled(!u.isEnabled());
        userRepository.save(u);
    }
    public Page<UserDTO> getAllUsersWithPagination(Pageable pageable) {
        Page<User> page = userRepository.findAll(pageable);
        return new PageImpl<>(page.getContent().stream().map(u -> new UserDTO(u.getUserId(), u.getUsername(), u.getEmail(), u.getRole(), u.isEnabled(), u.getCreatedAt(), u.getLastLogin())).collect(Collectors.toList()), pageable, page.getTotalElements());
    }
    public Page<UserDTO> searchUsers(String username, String email, UserRole role, Boolean enabled, LocalDateTime start, LocalDateTime end, Pageable pageable) {
        return getAllUsersWithPagination(pageable);
    }
    public Map<String, Object> getUserStatistics() { return Map.of("total", userRepository.count()); }
    public Optional<User> getUserById(Long id) { return userRepository.findById(id); }
}
