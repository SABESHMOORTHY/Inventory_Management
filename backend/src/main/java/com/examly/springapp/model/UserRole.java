package com.examly.springapp.model;
public enum UserRole {
    ADMIN, INVENTORY_MANAGER, MANAGER, WAREHOUSE_STAFF, WAREHOUSE, SALES_STAFF, SALES, STAFF;
    public static UserRole fromString(String role) {
        for (UserRole r : UserRole.values()) {
            if (r.name().equalsIgnoreCase(role)) return r;
        }
        throw new IllegalArgumentException("Unknown role: " + role);
    }
}
