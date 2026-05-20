import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./CommandPalette.css";

const CommandPalette = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef(null);
    const navigate = useNavigate();

    // Keybindings to open palette
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "k") {
                e.preventDefault();
                setIsOpen((prev) => !prev);
            }
            if (e.key === "Escape") {
                setIsOpen(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
            setQuery("");
            setSelectedIndex(0);
        }
    }, [isOpen]);

    const getResults = (q) => {
        const search = q.toLowerCase();
        if (!search) {
            return [
                { title: "Go to Dashboard", action: () => navigate("/") },
                { title: "View Inventory", action: () => navigate("/inventory") },
                { title: "View Low Stock Alerts", action: () => navigate("/reporting-dashboard") },
                { title: "Manage Warehouses", action: () => navigate("/warehouses") },
                { title: "Add New Product", action: () => navigate("/add") }
            ];
        }

        const results = [];

        // Natural query simulation
        if (search.includes("low stock") || search.includes("alert") || search.includes("report")) {
            results.push({ title: "View Low Stock Alerts (Reporting Dashboard)", action: () => navigate("/reporting-dashboard") });
        }
        
        if (search.includes("restock") || search.includes("adjust") || search.includes("add stock")) {
            results.push({ title: "Adjust Stock Levels", action: () => navigate("/stock-adjustment") });
        }
        
        if (search.includes("order") || search.includes("purchase")) {
            results.push({ title: "View Orders", action: () => navigate("/orders") });
            results.push({ title: "Create New Order", action: () => navigate("/orders/create") });
        }

        if (search.includes("user") || search.includes("role") || search.includes("staff")) {
            results.push({ title: "Manage Users", action: () => navigate("/users") });
        }

        if (search.includes("warehouse") || search.includes("location") || search.includes("bay")) {
            results.push({ title: "Manage Warehouses", action: () => navigate("/warehouses") });
        }

        // Generic inventory search fallback
        results.push({ 
            title: `Search inventory for "${search}"`, 
            action: () => {
                navigate(`/inventory`); 
                // Note: Realistically you'd pass the query via state or URL params, 
                // but this acts as a quick jump for now.
            }
        });

        return results;
    };

    const results = getResults(query);

    const handleKeyDown = (e) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
        } else if (e.key === "Enter") {
            e.preventDefault();
            if (results[selectedIndex]) {
                results[selectedIndex].action();
                setIsOpen(false);
            }
        }
    };

    if (!isOpen) return null;

    return (
        <div className="command-palette-overlay" onClick={() => setIsOpen(false)}>
            <div className="command-palette-modal" onClick={(e) => e.stopPropagation()}>
                <div className="command-palette-header">
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Type a command or search (e.g., 'restock laptops', 'show low stock')..."
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setSelectedIndex(0);
                        }}
                        onKeyDown={handleKeyDown}
                        className="command-palette-input"
                    />
                </div>
                <div className="command-palette-results">
                    {results.length > 0 ? (
                        results.map((result, index) => (
                            <div
                                key={index}
                                className={`command-palette-item ${index === selectedIndex ? "selected" : ""}`}
                                onClick={() => {
                                    result.action();
                                    setIsOpen(false);
                                }}
                                onMouseEnter={() => setSelectedIndex(index)}
                            >
                                {result.title}
                            </div>
                        ))
                    ) : (
                        <div className="command-palette-empty">No results found</div>
                    )}
                </div>
                <div className="command-palette-footer">
                    <span><b>↑↓</b> to navigate</span>
                    <span><b>Enter</b> to select</span>
                    <span><b>Esc</b> to close</span>
                </div>
            </div>
        </div>
    );
};

export default CommandPalette;
