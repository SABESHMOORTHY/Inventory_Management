import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { loginUser } from "../../services/authService";
import './UserManagement.css';

const LoginForm = () => { 
    const { login } = useAuth();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    // useRef hooks for form elements
    const formRef = useRef(null);
    const usernameInputRef = useRef(null);
    const passwordInputRef = useRef(null);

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
        return true;
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        // Use useRef for validation
        if (!validateForm()) {
            return;
        }

        try {
            const data = await loginUser(username, password);
            login(data);
            // Redirect to dashboard after successful login
            window.location.href = "/";
        } catch (err) {
            setError(err.message || "Login failed");
            // Focus username field on error for retry
            usernameInputRef.current?.focus();
        }
    };

    return (
        <div className="user-form-container">
            <h2>Login</h2>
            <form ref={formRef} onSubmit={handleLogin}>
                <input ref={usernameInputRef} type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required />
                <input ref={passwordInputRef} type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
                <button type="submit">Login</button>
                <button type="button" onClick={clearForm} style={{marginLeft: '10px', background: '#6c757d'}}>Clear</button>
                {error && <p className="error-text">{error}</p>}
            </form>
        </div>
    );
};

export default LoginForm;
