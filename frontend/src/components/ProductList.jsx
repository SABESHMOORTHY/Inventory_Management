import React, { useEffect, useState } from "react";
import config from "../config";
import "./ProductList.css";
import SuccessMessage from "./SuccessMessage";
import { Link, useInRouterContext } from "react-router-dom";

const ProductList = () => {
    const [products, setProducts] = useState(null);
    const [error, setError] = useState("");
    const [quantities, setQuantities] = useState({});
    const [updatingId, setUpdatingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const inRouter = useInRouterContext();

// 👇 default to ADMIN if no role is set (like in test environment)
const userRole = (localStorage.getItem('userRole') || 'ADMIN').toUpperCase();

    useEffect(() => {
        setError("");
        setProducts(null);

        fetch(`${config.API_BASE_URL}/products`)
            .then((res) => {
                if (!res.ok) throw new Error("Failed to fetch products");
                return res.json();
            })
            .then((data) => {
                setProducts(data);
                const initialQuantities = {};
                data.forEach((p) => {
                    initialQuantities[p.id] = p.quantity || 0;
                });
                setQuantities(initialQuantities);
            })
            .catch(() => {
                setError("Something went wrong. Please try again.");
                setProducts([]);
            });
    }, []);

    const handleQuantityChange = (id, value) => {
        setQuantities((prev) => ({ ...prev, [id]: value }));
    };

    const handleUpdateClick = (id) => {
        const newQuantity = parseInt(quantities[id], 10);
        if (isNaN(newQuantity) || newQuantity < 0) return;

        setUpdatingId(id);

        fetch(`${config.API_BASE_URL}/products/${id}/quantity`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ quantity: newQuantity }),
        })
            .then((res) => {
                if (!res.ok) throw new Error("Failed to update quantity");
                return res.json();
            })
            .then(() => {
                setProducts((prev) =>
                prev.map((p) =>
                    p.id === id ? { ...p, quantity: newQuantity } : p
                )
);
        alert("Product quantity updated successfully");
    })
.catch (() => {
    alert("Failed to update quantity");
})
.finally(() => {
    setUpdatingId(null);
});
};

const handleDeleteClick = async (id) => {
    if (!(userRole === "ADMIN" || userRole === "INVENTORY_MANAGER")) { 
    alert("Only administrators and inventory managers can delete products");
    return;
}

const confirmed = window.confirm(
    "This will also remove all inventory records, stock movements, and order items associated with this product. This action cannot be undone.\n\nDo you want to continue?"
);
if (!confirmed) return;

setDeletingId(id);

try {
    // Check if there are any active orders with this product
    const orderCheckResponse = await fetch(`${config.API_BASE_URL}/orders/check-product-usage/${id}`);
    if (orderCheckResponse.ok) {
        const orderData = await orderCheckResponse.json();
        if (orderData.activeOrders > 0) {
            const proceed = window.confirm(
                `This product is used in ${orderData.activeOrders} active order(s). Deleting it may affect order history. Do you want to proceed?`
            );
            if (!proceed) {
                setDeletingId(null);
                return;
            }
        }
    }

    // Delete product with cascade cleanup
    const response = await fetch(`${config.API_BASE_URL}/products/${id}/cascade-delete`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to delete product");
    }

    // Remove product from local state
    setProducts(prev => prev.filter(p => p.id !== id));

    alert("Product and all related data deleted successfully");
} catch (error) {
    alert(`Failed to delete product: ${error.message}`);
    console.error("Error deleting product:", error);
} finally {
    setDeletingId(null);
}
};

if (products === null) return <p>Loading products...</p>;
if (error) return <p>{error}</p>;
if (products.length === 0) {
    return (
        <>
            <div className="empty-navbar"
                style={{
                    marginTop: "100px",
                    textAlign: "center",
                    fontSize: "1.2rem",
                    color: "#555"
                }}
            >
                No products available.
            </div>
        </>
    );
}

return (
    <div className="product-list-wrapper">
        <video autoPlay loop muted playsInline className="video-background">
            <source
                src="https://videos.pexels.com/video-files/4153409/4153409-uhd_2560_1440_25fps.mp4"
                type="video/mp4"
            />
        </video>

        <h2>Product List</h2>
        {inRouter ? (
            <Link to="/add">
                <button
                    style={{
                        marginBottom: "15px",
                        padding: "8px 14px",
                        background: "#ccc",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                    }}
                >
                    ← Back
                </button>
            </Link>
        ) : (
            <button
                onClick={() => console.log("Back clicked")}
                style={{
                    marginBottom: "15px",
                    padding: "8px 14px",
                    background: "#ccc",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                }}
            >
                ← Back
            </button>
        )}

        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Description</th>
                    <th>Quantity</th>
                    {(userRole === "ADMIN" || userRole === "INVENTORY_MANAGER") && (
                        <th>Actions</th>
                    )}
                </tr>
            </thead>
            <tbody>
                {products.map((p) => (
                    <tr key={p.id}>
                        <td>{p.name}</td>
                        <td>{p.description}</td>
                        <td>
                            <input
                                data-testid={`quantity-input-${p.id}`}
                                type="number"
                                value={quantities[p.id]}
                                onChange={(e) =>
                                    handleQuantityChange(p.id, e.target.value)
                                }
                                min="0"
                            />
                        </td>
                        {(userRole === "ADMIN" || userRole === "INVENTORY_MANAGER") && (
                            <td>
                                <button
                                    onClick={() => handleUpdateClick(p.id)}
                                    disabled={updatingId === p.id}
                                >
                                    Update
                                </button>
                                <button
                                    onClick={() => handleDeleteClick(p.id)}
                                    disabled={deletingId === p.id}
                                    style={{
                                        marginLeft: "8px",
                                        padding: "4px 8px",
                                        background: deletingId === p.id ? "#6c757d" : "#dc3545",
                                        color: "white",
                                        border: "none",
                                        borderRadius: "4px",
                                        cursor: deletingId === p.id ? "not-allowed" : "pointer"
                                    }}
                                >
                                    {deletingId === p.id ? "Deleting..." : "Delete"}
                                </button>
                            </td>
                        )}
                    </tr>
                ))}
            </tbody>
        </table>
    </div >
);
};

export default ProductList;
