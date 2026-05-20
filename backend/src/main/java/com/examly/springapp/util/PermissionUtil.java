package com.examly.springapp.util;
import com.examly.springapp.model.User;
public class PermissionUtil {
    public static boolean isAdmin(User user) {
        return user != null && user.isAdmin();
    }
    public static boolean canEditInventory(User user) {
        return isAdmin(user) || (user != null && user.getRole() == com.examly.springapp.model.UserRole.INVENTORY_MANAGER);
    }
    public static boolean canAdjustStock(User user) {
        return canEditInventory(user);
    }
}
