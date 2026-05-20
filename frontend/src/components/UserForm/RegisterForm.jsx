import React, { useState, useRef, useEffect } from "react";
import config from "../../config";
import { useAuth } from "../../context/AuthContext";
import './UserManagement.css';

const RegisterForm = ({ onSuccess }) => { 
    const { login } = useAuth();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [email, setEmail] = useState("");
    // All users register as STAFF by default
    const [role] = useState("STAFF");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // useRef hooks for form elements
    const formRef = useRef(null);
    const usernameInputRef = useRef(null);
    const passwordInputRef = useRef(null);
    const emailInputRef = useRef(null);

    // Auto-focus username field when component mounts
    useEffect(() => {
        if (usernameInputRef.current) {
            usernameInputRef.current.focus();
        }
    }, []);

    // Clear form using useRef
    const clearForm = () => {
        setUsername("");
        setPassword("");
        setEmail("");
        setError("");
        if (usernameInputRef.current) {
            usernameInputRef.current.focus();
        }
    };

    // Validate form using useRef
    const validateForm = () => {
        if (!username.trim()) {
            setError("Username is required");
            usernameInputRef.current?.focus();
            return false;
        }
        if (!password.trim()) {
            setError("Password is required");
            passwordInputRef.current?.focus();
            return false;
        }
        if (!email.trim()) {
            setError("Email is required");
            emailInputRef.current?.focus();
            return false;
        }
        return true;
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        // Use useRef for validation
        if (!validateForm()) {
            setLoading(false);
            return;
        }

        try {
            const res = await fetch(`${config.API_BASE_URL}/users/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password, role, email }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Registration failed");

            alert("User registered successfully! Please login with your credentials.");
            // Redirect to login page after successful registration
            window.location.href = "/login";
            setUsername(""); setPassword(""); setEmail("");
            if (onSuccess) onSuccess();
        } catch (err) {
            setError(err.message);
            // Focus first field on error for retry
            usernameInputRef.current?.focus();
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="user-form-container">
            <h2>Register</h2>
            <form ref={formRef} onSubmit={handleRegister}>
                <input ref={usernameInputRef} type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required />
                <input ref={passwordInputRef} type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
                <input ref={emailInputRef} type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />

                <button type="submit" disabled={loading}>{loading ? "Registering..." : "Register"}</button>
                <button type="button" onClick={clearForm} style={{marginLeft: '10px', background: '#6c757d'}}>Clear</button>
                {error && <p className="error-text">{error}</p>}
            </form>
        </div>
    );
};

export default RegisterForm;
