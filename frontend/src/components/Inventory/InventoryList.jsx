import React, { useState, useEffect, useRef } from 'react';
import './Inventory.css';
import './ActivityFeed.css';
import config from '../../config';
import StockAdjustmentForm from './StockAdjustmentForm';
import EditInventoryForm from './EditInventoryForm';

const InventoryList = () => {
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');
    const [showAdjustmentForm, setShowAdjustmentForm] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showEditForm, setShowEditForm] = useState(false);

    // useRef hooks for form elements
    const searchInputRef = useRef(null);
    const filterSelectRef = useRef(null);
    const tableRef = useRef(null);

    // Auto-focus search input when component mounts
    useEffect(() => {
        if (searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, []);

    // Clear search and filters using useRef
    const clearFilters = () => {
        setSearchTerm('');
        setFilterCategory('all');
        if (searchInputRef.current) {
            searchInputRef.current.focus();
        }
    };

    useEffect(() => {
        fetchInventory();
    }, []);

    const fetchInventory = async () => {
        try {
            const response = await fetch(`${config.API_BASE_URL}/inventory/stock`);
            if (!response.ok) throw new Error('Failed to load inventory');
            const data = await response.json();
            setInventory(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching inventory:', error);
            setInventory([]);
        } finally {
            setLoading(false);
        }
    };

    const filteredInventory = inventory.filter(item => {
        const name = ((item.productName) || (item.product && item.product.name) || '').toLowerCase();
        const code = ((item.productCode) || (item.product && item.product.code) || '').toLowerCase();
        const category = (item.category || (item.product && item.product.category) || '').toLowerCase();
        const matchesSearch = name.includes(searchTerm.toLowerCase()) || code.includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory === '' || filterCategory === 'all' || category === filterCategory.toLowerCase();
        
        return matchesSearch && matchesCategory;
    });

    const getStockStatus = (quantity, minStock) => {
        const qty = typeof quantity === 'number' ? quantity : parseInt(quantity || 0, 10);
        const min = typeof minStock === 'number' ? minStock : parseInt(minStock || 0, 10);
        if (qty <= 0) return 'out-of-stock';
        if (qty <= min) return 'low-stock';
        return 'in-stock';
    };

    const handleEditClick = (item) => {
        setSelectedProduct(item);
        setShowEditForm(true);
        setShowAdjustmentForm(false);
    };

    const handleAdjustStockClick = (item) => {
        setSelectedProduct(item);
        setShowAdjustmentForm(true);
        setShowEditForm(false);
    };

    const handleCloseForms = () => {
        setShowAdjustmentForm(false);
        setShowEditForm(false);
        setSelectedProduct(null);
        fetchInventory(); // Refresh inventory after changes
    };

    if (loading) {
        return <div className="loading">Loading inventory...</div>;
    }

    return (
        <div className="inventory-container">
            <div className="inventory-header">
                <h2>Inventory Management</h2>
                <div className="inventory-controls">
                    <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />

                    <select
                        ref={filterSelectRef}
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="filter-select"
                    >
                        <option value="">All Categories</option>
                        <option value="electronics">Electronics</option>
                        <option value="clothing">Clothing & Apparel</option>
                        <option value="books">Books & Media</option>
                        <option value="home">Home & Garden</option>
                        <option value="sports">Sports & Outdoors</option>
                        <option value="automotive">Automotive</option>
                        <option value="health">Health & Beauty</option>
                        <option value="food">Food & Beverages</option>
                        <option value="toys">Toys & Games</option>
                        <option value="office">Office Supplies</option>
                        <option value="other">Other</option>
                    </select>

                    <button onClick={clearFilters} className="btn-refresh">
                        Clear Filters
                    </button>
                </div>
            </div>

            <div className="inventory-table-container">
                <table ref={tableRef} className="inventory-table">
                    <thead>
                        <tr>
                            <th>Product Code</th>
                            <th>Product Name</th>
                            <th>Category</th>
                            <th>Stock River</th>
                            <th>Status</th>
                            <th>Last Updated</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredInventory.map((item) => {
                            const code = item.productCode || (item.product && item.product.code) || '-';
                            const name = item.productName || (item.product && item.product.name) || '-';
                            const category = item.category || (item.product && item.product.category) || '-';
                            const quantity = item.quantity ?? 0;
                            const minLevel = item.minStockLevel ?? 0;
                            const status = getStockStatus(quantity, minLevel);
                            const lastUpdated = item.lastUpdated ? new Date(item.lastUpdated).toLocaleDateString() : '-';
                            return (
                                <tr key={item.id} className={status}>
                                    <td>{code}</td>
                                    <td>{name}</td>
                                    <td>{category}</td>
                                    <td>
                                        <div className="stock-river-container">
                                            <div 
                                                className={`stock-river-bar ${status}`}
                                                style={{ width: `${Math.min((quantity / (minLevel * 3)) * 100, 100)}%` }}
                                            ></div>
                                            <div 
                                                className="stock-river-threshold"
                                                style={{ left: `${(1 / 3) * 100}%` }}
                                                title={`Min Stock Level: ${minLevel}`}
                                            ></div>
                                            <span className="stock-river-label">{quantity} / {minLevel} min</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`status-badge ${status}`}>
                                            {status.replace('-', ' ')}
                                        </span>
                                    </td>
                                    <td>{lastUpdated}</td>
                                    <td>
                                        {localStorage.getItem('userRole') === 'ADMIN' && (
                                            <button
                                                className="btn-edit"
                                                onClick={() => handleEditClick(item)}
                                            >
                                                Edit
                                            </button>
                                        )}
                                        {(localStorage.getItem('userRole') === 'INVENTORY_MANAGER' ||
                                            localStorage.getItem('userRole') === 'ADMIN') && (
                                                <button
                                                    className="btn-adjust"
                                                    onClick={() => handleAdjustStockClick(item)}
                                                >
                                                    Adjust
                                                </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {filteredInventory.length === 0 && (
                <div className="no-data">
                    <p>No inventory items found.</p>
                </div>
            )}

            {/* Stock Adjustment Form */}
            {showAdjustmentForm && selectedProduct && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Adjust Stock - {selectedProduct.productName || (selectedProduct.product && selectedProduct.product.name) || 'Product'}</h3>
                            <button className="close-btn" onClick={handleCloseForms}>&times;</button>
                        </div>
                        <StockAdjustmentForm
                            productId={selectedProduct.productId || (selectedProduct.product && selectedProduct.product.id)}
                            onClose={handleCloseForms}
                            currentStock={selectedProduct.quantity || 0}
                            inventoryItem={selectedProduct}
                        />
                    </div>
                </div>
            )}

            {/* Edit Form Modal */}
            {showEditForm && selectedProduct && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Edit Inventory - {selectedProduct.productName || (selectedProduct.product && selectedProduct.product.name) || 'Product'}</h3>
                            <button className="close-btn" onClick={handleCloseForms}>&times;</button>
                        </div>
                        <EditInventoryForm
                            inventoryItem={selectedProduct}
                            onClose={handleCloseForms}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default InventoryList;
