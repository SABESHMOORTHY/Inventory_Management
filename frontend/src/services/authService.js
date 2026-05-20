// src/services/authService.js
import config from "../config";

export const loginUser = async (username, password) => { 
const res = await fetch(`${config.API_BASE_URL}/users/login`, {
method: "POST",
    headers: { "Content-Type": "application/json" },
body: JSON.stringify({ username, password }),
});

if (!res.ok) throw new Error("Login failed");

const data = await res.json();
return data; // Should return the logged-in user object
            };

export const registerUser = async (user) => {
    const res = await fetch(`${config.API_BASE_URL}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
    });

    if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Registration failed");
    }

    const data = await res.json();
    return data;
};

export const resetPassword = async (username, newPassword) => {
    const res = await fetch(`${config.API_BASE_URL}/users/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, newPassword }),
    });

    if (!res.ok) throw new Error("Password reset failed");

    return await res.json();
};
