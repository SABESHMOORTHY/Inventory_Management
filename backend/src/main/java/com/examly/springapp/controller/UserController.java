package com.examly.springapp.controller;

import com.examly.springapp.dto.UserDTO;
import com.examly.springapp.model.User;
import com.examly.springapp.model.UserRole;
import com.examly.springapp.service.AuthService;
import com.examly.springapp.service.UserService;
import com.examly.springapp.util.PermissionUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserService userService;

    // Register new user
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        try {
            // Set default values for new users
            if (user.getRole() == null) {
                user.setRole(UserRole.WAREHOUSE_STAFF); // Default role
            }
            // Set enabled to true by default (primitive boolean, not Boolean)
            user.setEnabled(true);
            if (user.getCreatedAt() == null) {
                user.setCreatedAt(LocalDateTime.now());
            }

            User savedUser = authService.register(user);

            // Log successful registration
            System.out.println("User registered successfully: " + savedUser.getUsername() +
                    " with ID: " + savedUser.getUserId() +
                    " and role: " + savedUser.getRole());

            return ResponseEntity.status(201).body(Map.of(
                    "message", "User registered successfully",
                    "userId", savedUser.getUserId(),
                    "username", savedUser.getUsername(),
                    "email", savedUser.getEmail(),
                    "role", savedUser.getRole(),
                    "enabled", savedUser.isEnabled()));
        } catch (RuntimeException e) {
            System.out.println("Registration failed: " + e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Login user
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody Map<String, String> loginData) {
        User user = authService.login(loginData.get("username"), loginData.get("password"));
        if (user != null) {
            // keep same logic, but return only safe fields
            return ResponseEntity.ok(Map.of(
                    "userId", user.getUserId(),
                    "username", user.getUsername(),
                    "role", user.getRole(),
                    "enabled", user.isEnabled()));
        }
        return ResponseEntity.status(401).body(Map.of("error", "Invalid username or password"));
    }

    // Reset password
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> data) {
        boolean success = authService.resetPassword(data.get("username"), data.get("newPassword"));
        if (success) {
            return ResponseEntity.ok(Map.of("message", "Password reset successful"));
        }
        return ResponseEntity.status(404).body(Map.of("error", "User not found"));
    }

    // Get all users (admin only)
    @GetMapping("/all")
    public ResponseEntity<?> getAllUsers(@RequestParam Long adminUserId) {
        try {
            System.out.println("getAllUsers called with adminUserId: " + adminUserId);

            // Check if requesting user is admin
            User adminUser = authService.getUserById(adminUserId);
            if (adminUser == null) {
                System.out.println("Admin user not found with ID: " + adminUserId);
                return ResponseEntity.badRequest().body(Map.of("error", "Admin user not found"));
            }

            System.out.println("Admin user found: " + adminUser.getUsername() + " with role: " + adminUser.getRole());

            if (!PermissionUtil.isAdmin(adminUser)) {
                System.out.println("User " + adminUser.getUsername() + " is not admin");
                return ResponseEntity.status(403).body(Map.of("error", "Only administrators can view all users"));
            }

            System.out.println("User " + adminUser.getUsername() + " is admin, fetching all users");
            java.util.List<User> users = authService.getAllUsers();
            System.out.println("Found " + users.size() + " users");
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            System.out.println("Exception in getAllUsers: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to get users: " + e.getMessage()));
        }
    }

    // Assign role to user (admin only)
    @PostMapping("/assign-role")
    public ResponseEntity<?> assignRoleToUser(@RequestBody Map<String, Object> request) {
        try {
            // Validate required fields
            if (!request.containsKey("adminUserId") || !request.containsKey("targetUserId")
                    || !request.containsKey("newRole")) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "adminUserId, targetUserId, and newRole are required"));
            }

            Long adminUserId = Long.valueOf(request.get("adminUserId").toString());
            Long targetUserId = Long.valueOf(request.get("targetUserId").toString());
            UserRole newRole = UserRole.fromString(request.get("newRole").toString());

            User updatedUser = authService.assignRoleToUser(adminUserId, targetUserId, newRole);
            return ResponseEntity.ok(Map.of("message", "Role assigned successfully", "user", updatedUser));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to assign role"));
        }
    }

    // Update user role (admin only)
    @PutMapping("/update-role")
    public ResponseEntity<?> updateUserRole(@RequestBody Map<String, Object> request) {
        try {
            // Validate required fields
            if (!request.containsKey("adminUserId") || !request.containsKey("targetUserId")
                    || !request.containsKey("newRole")) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "adminUserId, targetUserId, and newRole are required"));
            }

            Long adminUserId = Long.valueOf(request.get("adminUserId").toString());
            Long targetUserId = Long.valueOf(request.get("targetUserId").toString());
            UserRole newRole = UserRole.fromString(request.get("newRole").toString());

            User updatedUser = authService.updateUserRole(adminUserId, targetUserId, newRole);
            return ResponseEntity.ok(Map.of("message", "Role updated successfully", "user", updatedUser));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to update role"));
        }
    }

    // Delete user (admin only)
    @DeleteMapping("/{userId}")
    public ResponseEntity<?> deleteUser(@PathVariable Long userId, @RequestParam Long currentUserId) {
        try {
            // Check if requesting user is admin
            User currentUser = authService.getUserById(currentUserId);
            if (currentUser == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Requesting user not found"));
            }

            if (!PermissionUtil.isAdmin(currentUser)) {
                return ResponseEntity.status(403)
                        .body(Map.of("error", "Access denied. Only administrators can delete users."));
            }

            // Prevent admin from deleting themselves
            if (userId.equals(currentUserId)) {
                return ResponseEntity.badRequest().body(Map.of("error", "Cannot delete your own account"));
            }

            // Check if target user exists
            User targetUser = authService.getUserById(userId);
            if (targetUser == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "User not found"));
            }

            // Delete the user using UserService
            userService.deleteUser(userId, currentUser);

            return ResponseEntity.ok(Map.of(
                    "message", "User deleted successfully",
                    "deletedUser", Map.of(
                            "userId", targetUser.getUserId(),
                            "username", targetUser.getUsername(),
                            "email", targetUser.getEmail())));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to delete user: " + e.getMessage()));
        }
    }

    // Toggle user enabled status (admin only)
    @PutMapping("/{userId}/toggle-status")
    public ResponseEntity<?> toggleUserStatus(@PathVariable Long userId, @RequestParam Long currentUserId) {
        try {
            // Check if requesting user is admin
            User currentUser = authService.getUserById(currentUserId);
            if (currentUser == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Requesting user not found"));
            }

            if (!PermissionUtil.isAdmin(currentUser)) {
                return ResponseEntity.status(403)
                        .body(Map.of("error", "Access denied. Only administrators can modify user status."));
            }

            // Prevent admin from disabling themselves
            if (userId.equals(currentUserId)) {
                return ResponseEntity.badRequest().body(Map.of("error", "Cannot modify your own account status"));
            }

            // Toggle user status using UserService
            userService.toggleUserStatus(userId, currentUser);

            // Get updated user info
            User updatedUser = authService.getUserById(userId);

            return ResponseEntity.ok(Map.of(
                    "message", "User status updated successfully",
                    "user", Map.of(
                            "userId", updatedUser.getUserId(),
                            "username", updatedUser.getUsername(),
                            "email", updatedUser.getEmail(),
                            "role", updatedUser.getRole(),
                            "enabled", updatedUser.isEnabled())));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to update user status: " + e.getMessage()));
        }
    }

    // Get all users with pagination and sorting
    @GetMapping("/paginated")
    public ResponseEntity<?> getAllUsersWithPagination(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDirection,
            @RequestParam Long currentUserId) {
        try {
            // Check if current user is admin
            User currentUser = authService.getUserById(currentUserId);
            if (currentUser == null || !currentUser.isAdmin()) {
                return ResponseEntity.status(403)
                        .body(Map.of("error", "Access denied. Only administrators can view user list."));
            }

            Sort sort = sortDirection.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending()
                    : Sort.by(sortBy).ascending();
            Pageable pageable = PageRequest.of(page, size, sort);

            Page<UserDTO> users = userService.getAllUsersWithPagination(pageable);
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to get users: " + e.getMessage()));
        }
    }

    // Search users with filters
    @GetMapping("/search")
    public ResponseEntity<?> searchUsers(
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) Boolean enabled,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDirection,
            @RequestParam Long currentUserId) {
        try {
            // Check if current user is admin
            User currentUser = authService.getUserById(currentUserId);
            if (currentUser == null || !currentUser.isAdmin()) {
                return ResponseEntity.status(403)
                        .body(Map.of("error", "Access denied. Only administrators can search users."));
            }

            UserRole userRole = null;
            if (role != null && !role.isEmpty()) {
                try {
                    userRole = UserRole.fromString(role);
                } catch (IllegalArgumentException e) {
                    return ResponseEntity.badRequest().body(Map.of("error", "Invalid role: " + role));
                }
            }

            Sort sort = sortDirection.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending()
                    : Sort.by(sortBy).ascending();
            Pageable pageable = PageRequest.of(page, size, sort);

            Page<UserDTO> users = userService.searchUsers(username, email, userRole, enabled, startDate, endDate,
                    pageable);
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to search users: " + e.getMessage()));
        }
    }

    // Get user statistics (admin only)
    @GetMapping("/statistics")
    public ResponseEntity<?> getUserStatistics(@RequestParam Long currentUserId) {
        try {
            User currentUser = authService.getUserById(currentUserId);
            if (currentUser == null || !currentUser.isAdmin()) {
                return ResponseEntity.status(403)
                        .body(Map.of("error", "Access denied. Only administrators can view statistics."));
            }

            Map<String, Object> stats = userService.getUserStatistics();
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to get user statistics"));
        }
    }

    // Debug user endpoint - get user details by ID

    public ResponseEntity<?> debugUser(@PathVariable Long userId) {
        return userService.getUserById(userId)
                .map(user -> ResponseEntity.ok(Map.of(
                        "userId", user.getUserId(),
                        "username", user.getUsername(),
                        "role", user.getRole(),
                        "enabled", user.isEnabled(),
                        "createdAt", user.getCreatedAt(),
                        "lastLogin", user.getLastLogin())))
                .orElse(ResponseEntity.status(404).body(Map.of("error", "User not found")));
    }

}
