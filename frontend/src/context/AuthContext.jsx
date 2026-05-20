// src/context/AuthContext.js
import React, { createContext, useState, useContext, useEffect } from "react";

// Create Context
const AuthContext = createContext();

// Provider Component
export const AuthProvider = ({ children }) => { 
// Load user from localStorage if available
const [user, setUser] = useState(() => {
const storedUser = localStorage.getItem("user");
return storedUser ? JSON.parse(storedUser) : null;
});

// Persist user in localStorage whenever it changes
useEffect(() => {
if (user) {
localStorage.setItem("user", JSON.stringify(user));
} else {
localStorage.removeItem("user");
}
}, [user]);

// Login function
const login = (userData) => {
setUser(userData);

// Store user role and ID in localStorage for role-based access control
if (userData && userData.role) {
localStorage.setItem('userRole', userData.role);
localStorage.setItem('userId', userData.userId || userData.id);
}
};

// Logout function
const logout = () => {
setUser(null);

// Clear role and user ID from localStorage
localStorage.removeItem('userRole');
localStorage.removeItem('userId');
};

return (
<AuthContext.Provider value={{ user, login, logout }}>
{children}
</AuthContext.Provider>
);
};

// Hook to use auth context
export const useAuth = () => useContext(AuthContext);
