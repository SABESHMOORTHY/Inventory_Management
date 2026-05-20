// src/components/ProtectedRoute.js
import React from "react";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, roles }) => {
    const { user } = useAuth();

    // If not logged in, redirect to login page
    if (!user) {
        window.location.href = "/login";
        return null;
    }

    // If roles are defined, check if user role is allowed
    if (roles) {
        const userRole = user.role || localStorage.getItem('userRole');
        if (!userRole || !roles.includes(userRole.toUpperCase())) {
            window.location.href = "/";
            return null;
        }
    }

    // User is authenticated and authorized
    return children;
};

export default ProtectedRoute;
