package com.examly.springapp.dto;

import com.examly.springapp.model.UserRole;
import java.time.LocalDateTime;

public class UserDTO {
private Long userId;
private String username;
private String email;
private UserRole role;
private boolean enabled;
private LocalDateTime createdAt;
private LocalDateTime lastLogin;

// Default constructor
public UserDTO() {}

// Constructor with all fields
public UserDTO(Long userId, String username, String email, UserRole role, 
boolean enabled, LocalDateTime createdAt, LocalDateTime lastLogin) {
this.userId = userId;
this.username = username;
this.email = email;
this.role = role;
this.enabled = enabled;
this.createdAt = createdAt;
this.lastLogin = lastLogin;
}

// Getters and Setters
public Long getUserId() {
return userId;
}

public void setUserId(Long userId) {
this.userId = userId;
}

public String getUsername() {
return username;
}

public void setUsername(String username) {
this.username = username;
}

public String getEmail() {
return email;
}

public void setEmail(String email) {
this.email = email;
}

public UserRole getRole() {
return role;
}

public void setRole(UserRole role) {
this.role = role;
}

public boolean isEnabled() {
return enabled;
}

public void setEnabled(boolean enabled) {
this.enabled = enabled;
}

public LocalDateTime getCreatedAt() {
return createdAt;
}

public void setCreatedAt(LocalDateTime createdAt) {
this.createdAt = createdAt;
}

public LocalDateTime getLastLogin() {
return lastLogin;
}

public void setLastLogin(LocalDateTime lastLogin) {
this.lastLogin = lastLogin;
}

// Role checking methods for frontend
public boolean isAdmin() {
return UserRole.ADMIN.equals(this.role);
}

public boolean isManager() {
return UserRole.INVENTORY_MANAGER.equals(this.role) || UserRole.MANAGER.equals(this.role);
}

public boolean isWarehouse() {
return UserRole.WAREHOUSE_STAFF.equals(this.role) || UserRole.WAREHOUSE.equals(this.role);
}

public boolean isSales() {
return UserRole.SALES_STAFF.equals(this.role) || UserRole.SALES.equals(this.role);
}
}
