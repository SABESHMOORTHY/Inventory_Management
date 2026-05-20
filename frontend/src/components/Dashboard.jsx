import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function Dashboard() {
    const fullText = "Seamlessly Manage Inventory, Orders & Reports in one place.";
    const [displayText, setDisplayText] = useState("");

    useEffect(() => {
        let index = 0;
        const interval = setInterval(() => {
            if (index < fullText.length) {
                setDisplayText(fullText.slice(0, index + 1));
                index++;
            } else {
                clearInterval(interval);
            }
        }, 50);
        return () => clearInterval(interval);
    }, []);

    const features = [
        {
            title: "Real-time Tracking",
            desc: "Monitor your stock levels across multiple locations instantly.",
            icon: "📦",
            color: "#1C5C4F",
            bg: "#EAF3EE",
            link: "/inventory"
        },
        {
            title: "Smart Order Management",
            desc: "Streamline purchase and sales orders from one central hub.",
            icon: "📋",
            color: "#1C5C4F",
            bg: "#EAF3EE",
            link: "/orders"
        },
        {
            title: "Advanced Analytics",
            desc: "Generate insightful reports to make data-driven decisions.",
            icon: "📊",
            color: "#854F0B",
            bg: "#FFF3E0",
            link: "/reports"
        },
        {
            title: "Supplier Network",
            desc: "Keep all your vendor information organized and accessible.",
            icon: "🤝",
            color: "#1C5C4F",
            bg: "#EAF3EE",
            link: "/suppliers"
        }
    ];

    return (
        <div style={{ 
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", 
            background: "#F7F6F2", 
            minHeight: "100vh",
            color: "#1C1C1A"
        }}>
            {/* Hero Section */}
            <section style={{ padding: "40px 20px", maxWidth: "1200px", margin: "0 auto" }}>
                <div style={{
                    background: "#FFFFFF",
                    borderRadius: "10px",
                    padding: "40px",
                    textAlign: "center",
                    border: "1.5px solid #E2DDD5"
                }}>
                    <div style={{ 
                        display: "inline-block", 
                        padding: "6px 12px", 
                        background: "#F0EEE8", 
                        borderRadius: "5px", 
                        color: "#1C1C1A", 
                        fontWeight: "600", 
                        fontSize: "0.85rem", 
                        marginBottom: "24px" 
                    }}>
                        v2.0 Inventory System
                    </div>
                    <h1 style={{ 
                        fontSize: "2.5rem", 
                        margin: "0 0 24px 0", 
                        fontWeight: "700",
                        color: "#1C1C1A",
                        lineHeight: "1.2"
                    }}>
                        Inventory Management, Simplified.
                    </h1>
                    <p style={{ 
                        fontSize: "1.1rem", 
                        minHeight: "2rem", 
                        color: "#555",
                        maxWidth: "600px",
                        margin: "0 auto",
                        fontWeight: "400"
                    }}>
                        {displayText}
                    </p>
                    
                    <div style={{ marginTop: "32px", display: "flex", justifyContent: "center", gap: "16px", flexWrap: "wrap" }}>
                        <Link to="/inventory" style={{
                            background: "#1C5C4F", color: "#fff", padding: "12px 24px", 
                            borderRadius: "6px", textDecoration: "none", fontWeight: "600",
                            transition: "background 0.2s",
                            display: "inline-flex", alignItems: "center", gap: "8px"
                        }}
                        onMouseOver={(e) => e.currentTarget.style.background = "#174D43"}
                        onMouseOut={(e) => e.currentTarget.style.background = "#1C5C4F"}
                        >
                            Open Dashboard →
                        </Link>
                        <Link to="/reports" style={{
                            background: "#FFFFFF", color: "#1C1C1A", padding: "12px 24px", 
                            borderRadius: "6px", textDecoration: "none", fontWeight: "600", 
                            border: "1.5px solid #E2DDD5", transition: "background 0.2s"
                        }}
                        onMouseOver={(e) => e.currentTarget.style.background = "#F0EEE8"}
                        onMouseOut={(e) => e.currentTarget.style.background = "#FFFFFF"}
                        >
                            View Analytics
                        </Link>
                    </div>
                </div>
            </section>

            {/* Quick Start Tutorial */}
            <section style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
                <div style={{
                    background: "#FFFFFF",
                    borderRadius: "10px",
                    padding: "40px",
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "40px",
                    alignItems: "center",
                    border: "1.5px solid #E2DDD5"
                }}>
                    <div>
                        <div style={{ 
                            display: "inline-block", 
                            padding: "6px 12px", 
                            background: "#EAF3EE", 
                            borderRadius: "5px", 
                            color: "#1C5C4F", 
                            fontWeight: "600", 
                            fontSize: "0.85rem", 
                            marginBottom: "16px" 
                        }}>
                            Tutorial
                        </div>
                        <h2 style={{ fontSize: "2rem", margin: "0 0 16px", color: "#1C1C1A", fontWeight: "700" }}>
                            See it in action
                        </h2>
                        <p style={{ color: "#555", fontSize: "1rem", lineHeight: "1.6", marginBottom: "24px" }}>
                            Watch how seamlessly you can track stock movements, process new orders, and monitor your warehouse capacity in real-time with our intuitive interface.
                        </p>
                        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                            {["Real-time synchronization across warehouses", "Automated low-stock alerts", "Comprehensive audit trails"].map((item, i) => (
                                <li key={i} style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px", color: "#1C1C1A", fontWeight: "400" }}>
                                    <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "24px", height: "24px", borderRadius: "5px", background: "#EAF3EE", color: "#1C5C4F", fontSize: "12px" }}>✓</span>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                    <div style={{
                        background: "#F9F8F5",
                        borderRadius: "10px",
                        border: "1.5px solid #E2DDD5",
                        padding: "20px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        aspectRatio: "4/3"
                    }}>
                        <svg viewBox="0 0 400 300" style={{ width: "100%", height: "auto" }}>
                            {/* Warehouse Background */}
                            <rect x="50" y="50" width="300" height="200" rx="4" fill="#F0EEE8" stroke="#E2DDD5" strokeWidth="2" />
                            
                            {/* Shelves */}
                            <line x1="80" y1="120" x2="320" y2="120" stroke="#E2DDD5" strokeWidth="4" strokeLinecap="round" />
                            <line x1="80" y1="180" x2="320" y2="180" stroke="#E2DDD5" strokeWidth="4" strokeLinecap="round" />
                            
                            {/* Boxes - Terracotta & Sage */}
                            <rect x="90" y="80" width="40" height="35" rx="2" fill="#D48166" opacity="0.8" />
                            <rect x="140" y="85" width="40" height="30" rx="2" fill="#5E7E73" opacity="0.8" />
                            <rect x="220" y="75" width="45" height="40" rx="2" fill="#D48166" opacity="0.6" />
                            
                            <rect x="100" y="140" width="45" height="35" rx="2" fill="#5E7E73" opacity="0.8" />
                            <rect x="160" y="145" width="35" height="30" rx="2" fill="#D48166" opacity="0.8" />
                            <rect x="250" y="135" width="40" height="40" rx="2" fill="#5E7E73" opacity="0.6" />
                            
                            <rect x="120" y="200" width="40" height="35" rx="2" fill="#D48166" opacity="0.8" />
                            <rect x="180" y="205" width="45" height="30" rx="2" fill="#5E7E73" opacity="0.8" />
                            
                            {/* Details on boxes */}
                            <line x1="95" y1="97" x2="125" y2="97" stroke="#F9F8F5" strokeWidth="2" opacity="0.5" />
                            <line x1="145" y1="100" x2="175" y2="100" stroke="#F9F8F5" strokeWidth="2" opacity="0.5" />
                            
                            {/* Checkmark to represent management/success */}
                            <circle cx="340" y="60" r="25" fill="#1C5C4F" />
                            <path d="M330 60 L337 67 L350 53" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section style={{ padding: "20px 20px 60px", maxWidth: "1200px", margin: "0 auto" }}>
                <div style={{ textAlign: "center", marginBottom: "40px" }}>
                    <h2 style={{ fontSize: "2rem", color: "#1C1C1A", fontWeight: "700", margin: "0 0 16px" }}>
                        Powerful tools for your operations
                    </h2>
                    <p style={{ color: "#555", fontSize: "1rem", maxWidth: "600px", margin: "0 auto" }}>
                        Everything you need to manage your business effectively, all in one tightly integrated platform.
                    </p>
                </div>

                <div style={{ 
                    display: "grid", 
                    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", 
                    gap: "24px" 
                }}>
                    {features.map((feature, index) => (
                        <Link key={index} to={feature.link} style={{ textDecoration: "none" }}>
                            <div style={{
                                background: "#FFFFFF", padding: "32px", borderRadius: "10px",
                                border: "1.5px solid #E2DDD5", transition: "background 0.2s",
                                height: "100%", display: "flex", flexDirection: "column"
                            }}
                            onMouseOver={(e) => e.currentTarget.style.background = "#F0EEE8"}
                            onMouseOut={(e) => e.currentTarget.style.background = "#FFFFFF"}
                            >
                                <div style={{ 
                                    width: "48px", height: "48px", borderRadius: "8px", background: feature.bg, 
                                    display: "flex", alignItems: "center", justifyContent: "center", 
                                    fontSize: "24px", marginBottom: "20px", color: feature.color
                                }}>
                                    {feature.icon}
                                </div>
                                <h3 style={{ fontSize: "1.2rem", margin: "0 0 12px", color: "#1C1C1A", fontWeight: "600" }}>{feature.title}</h3>
                                <p style={{ color: "#555", lineHeight: "1.5", margin: "0 0 24px", flexGrow: 1, fontWeight: "400" }}>{feature.desc}</p>
                                <div style={{ color: feature.color, fontWeight: "600", fontSize: "0.95rem", display: "flex", alignItems: "center", gap: "6px" }}>
                                    Explore →
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Footer */}
            <footer style={{ borderTop: "1.5px solid #E2DDD5", background: "#FFFFFF", padding: "30px 20px", textAlign: "center" }}>
                <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "20px" }}>
                    <div style={{ fontWeight: "700", color: "#1C1C1A", fontSize: "1.1rem" }}>
                        InventoryManager
                    </div>
                    <p style={{ color: "#555", margin: 0, fontSize: "0.9rem" }}>
                        © {new Date().getFullYear()} All Rights Reserved.
                    </p>
                </div>
            </footer>
            
            <style>{`
                @media (max-width: 768px) {
                    section > div[style*="grid-template-columns: 1fr 1fr"] {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </div>
    );
}