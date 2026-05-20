import React, { useState, useEffect, useRef } from 'react';
import './WarehouseList.css';
import config from '../../config';

const WarehouseList = () => {
    const [warehouses, setWarehouses] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterLocation, setFilterLocation] = useState('all');

    // useRef hooks for form elements
    const searchInputRef = useRef(null);
    const filterSelectRef = useRef(null);
    const warehouseNameRef = useRef(null);
    const warehouseLocationRef = useRef(null);
    const productSelectRef = useRef(null);
    const warehouseSelectRef = useRef(null);
    const quantityInputRef = useRef(null);
    const editWarehouseNameRef = useRef(null);
    const editWarehouseLocationRef = useRef(null);
    const editWarehouseCodeRef = useRef(null);
    const editCapacityRef = useRef(null);
    const editManagerNameRef = useRef(null);

    const [showAddWarehouse, setShowAddWarehouse] = useState(false);
    const [showAddProduct, setShowAddProduct] = useState(false);

    const [newWarehouse, setNewWarehouse] = useState({ warehouseName: '', location: '' });

    const [initInventory, setInitInventory] = useState({ productId: '', warehouseId: '', initialQuantity: 0 });

    // Edit modal state
    const [showEditWarehouse, setShowEditWarehouse] = useState(false);
    const [editWarehouse, setEditWarehouse] = useState({ id: null, warehouseName: '', location: '', warehouseCode: '', capacity: '', managerName: '' });

    const userRole = (localStorage.getItem('userRole') || '').toUpperCase();
    const isAdmin = userRole === 'ADMIN';
    const isInventoryManager = userRole === 'INVENTORY_MANAGER';
    const isStaff = userRole === 'STAFF';

    useEffect(() => {
        Promise.all([fetchWarehouses(), fetchProducts()]).finally(() => setLoading(false));
    }, []);

    const fetchWarehouses = async () => {
        try {
            const response = await fetch(`${config.API_BASE_URL}/warehouses`);
            if (!response.ok) throw new Error('Failed to load warehouses');
            const data = await response.json();
            setWarehouses(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching warehouses:', error);
            setWarehouses([]);
        }
    };

    const fetchProducts = async () => {
        try {
            const res = await fetch(`${config.API_BASE_URL}/products`);
            if (!res.ok) throw new Error('Failed to load products');
            const data = await res.json();
            setProducts(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error('Error fetching products:', e);
            setProducts([]);
        }
    };

    const handleCreateWarehouse = async (e) => {
        e.preventDefault();
        if (!isAdmin) { alert('Only administrators can create warehouses'); return; }
        try {
            const res = await fetch(`${config.API_BASE_URL}/warehouses`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newWarehouse)
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                alert(`Failed to add warehouse: ${err.error || res.status}`);
                return;
            }
            await fetchWarehouses();
            setShowAddWarehouse(false);
            setNewWarehouse({ warehouseName: '', location: '' });
        } catch (e) {
            alert('Network error');
        }
    };

    const handleInitInventory = async (e) => {
        e.preventDefault();
        if (!isAdmin) { alert('Only administrators can add products to warehouses'); return; }
        const productIdNum = Number(initInventory.productId);
        const warehouseIdNum = Number(initInventory.warehouseId);
        const qtyNum = Math.max(0, Number(initInventory.initialQuantity) || 0);
        try {
            const res = await fetch(`${config.API_BASE_URL}/inventory/init`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    productId: productIdNum,
                    warehouseId: warehouseIdNum,
                    initialQuantity: qtyNum
                })
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                const msg = (err && err.error) ? err.error : '';
                if (typeof msg === 'string' && msg.toLowerCase().includes('already exists')) {
                    const confirmAdd = window.confirm('Inventory already exists for this product in the selected warehouse. Do you want to add this quantity to existing stock?');
                    if (confirmAdd) {
                        const userId = Number(localStorage.getItem('userId') || '1');
                        const adjustRes = await fetch(`${config.API_BASE_URL}/inventory/adjust`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                productId: productIdNum,
                                warehouseId: warehouseIdNum,
                                quantity: qtyNum,
                                adjustmentType: 'ADD',
                                userId
                            })
                        });
                        if (adjustRes.ok) {
                            alert('Existing stock increased successfully');
                            setShowAddProduct(false);
                            setInitInventory({ productId: '', warehouseId: '', initialQuantity: 0 });
                            return;
                        } else {
                            const aerr = await adjustRes.json().catch(() => ({}));
                            alert(`Failed to adjust stock: ${aerr.error || adjustRes.status}`);
                            return;
                        }
                    }
                }
                alert(`Failed to initialize inventory: ${msg || res.status}`);
                return;
            }
            alert('Product added to warehouse');
            setShowAddProduct(false);
            setInitInventory({ productId: '', warehouseId: '', initialQuantity: 0 });
        } catch (e2) {
            alert('Network error');
        }
    };

    const handleDeleteWarehouse = async (warehouseId) => {
        if (!isAdmin) { alert('Only administrators can delete warehouses'); return; }
        const ok = window.confirm('Are you sure you want to delete this warehouse? This action cannot be undone.');
        if (!ok) return;
        try {
            const res = await fetch(`${config.API_BASE_URL}/warehouses/${warehouseId}`, { method: 'DELETE' });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                alert(`Failed to delete warehouse: ${err.error || res.status}`);
                return;
            }
            await fetchWarehouses();
            alert('Warehouse deleted');
        } catch (e) {
            alert('Network error');
        }
    };
    const openEditWarehouse = (w) => {
        if (!isAdmin) { alert('Only administrators can edit warehouses'); return; }
        setEditWarehouse({
            id: w.id,
            warehouseName: w.warehouseName || '',
            location: w.location || '',
            warehouseCode: w.warehouseCode || '',
            capacity: w.capacity ?? '',
            managerName: w.managerName || ''
        });
        setShowEditWarehouse(true);
    };

    const handleUpdateWarehouse = async (e) => {
        e.preventDefault();
        if (!isAdmin) { alert('Only administrators can update warehouses'); return; }
        try {
            const body = {
                warehouseName: editWarehouse.warehouseName,
                location: editWarehouse.location,
                warehouseCode: editWarehouse.warehouseCode,
                capacity: editWarehouse.capacity === '' ? null : Number(editWarehouse.capacity),
                managerName: editWarehouse.managerName
            };
            const res = await fetch(`${config.API_BASE_URL}/warehouses/${editWarehouse.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                alert(`Failed to update warehouse: ${err.error || res.status}`);
                return;
            }
            setShowEditWarehouse(false);
            await fetchWarehouses();
            alert('Warehouse updated');
        } catch (e) {
            alert('Network error');
        }
    };

    const filteredWarehouses = warehouses.filter(warehouse => {
        const name = (warehouse.warehouseName || warehouse.name || '').toLowerCase();
        const location = (warehouse.location || '').toLowerCase();
        const matchesSearch = name.includes(searchTerm.toLowerCase()) || location.includes(searchTerm.toLowerCase());
        const matchesLocation = filterLocation === 'all' || (warehouse.location === filterLocation);
        return matchesSearch && matchesLocation;
    });

    const getCapacityPercentage = (current, total) => {
        const c = parseInt(current || 0, 10);
        const t = parseInt(total || 0, 10);
        return t > 0 ? Math.round((c / t) * 100) : 0;
    };

    const getCapacityColor = (percentage) => {
        if (percentage >= 90) return '#dc3545';
        if (percentage >= 75) return '#ffc107';
        return '#28a745';
    };

    if (loading) {
        return <div className="loading">Loading warehouses...</div>;
    }
    return (
        <div className="warehouses-container">
            <div className="warehouses-header">
                <h2>Warehouse Management</h2>
                <div className="warehouses-controls">
                    <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Search warehouses..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                    <select
                        ref={filterSelectRef}
                        value={filterLocation}
                        onChange={(e) => setFilterLocation(e.target.value)}
                        className="filter-select"
                    >
                        <option value="all">All Locations</option>
                        <option value="North">North</option>
                        <option value="South">South</option>
                        <option value="East">East</option>
                        <option value="West">West</option>
                        <option value="Central">Central</option>
                    </select>
                    {isAdmin && (
                        <button className="btn-add" onClick={() => setShowAddWarehouse(true)}>Add Warehouse</button>
                    )}
                    {isAdmin && (
                        <button className="btn-add" onClick={() => setShowAddProduct(true)}>Add Product to Warehouse</button>
                    )}
                </div>
            </div>

            <div className="warehouses-table-container">
                <table className="warehouses-table">
                    <thead>
                        <tr>
                            <th>Warehouse ID</th>
                            <th>Name</th>
                            <th>Location</th>
                            <th>Capacity</th>
                            <th>Manager</th>
                            <th>Stock Utilization</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredWarehouses.map((warehouse) => {
                            const capacityPercentage = getCapacityPercentage(warehouse.currentStock, warehouse.capacity);
                            return (
                                <tr key={warehouse.id || warehouse.warehouseCode}>
                                    <td>{warehouse.warehouseCode || warehouse.id}</td>
                                    <td>{warehouse.warehouseName || warehouse.name || '-'}</td>
                                    <td>{warehouse.location || '-'}</td>
                                    <td>{warehouse.capacity ?? '-'} units</td>
                                    <td>{warehouse.managerName || '-'}</td>
                                    <td>
                                        <div className="utilization-badge-container">
                                            <span className="utilization-badge" style={{ backgroundColor: getCapacityColor(capacityPercentage) }}>
                                                {capacityPercentage}%
                                            </span>
                                        </div>
                                    </td>
                                    <td>
                                        <button className="btn-view">VIEW</button>
                                        {isAdmin && (
                                            <>
                                                <button className="btn-edit" onClick={() => openEditWarehouse(warehouse)}>Edit</button>
                                                <button className="btn-delete" onClick={() => handleDeleteWarehouse(warehouse.id)}>Delete</button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {filteredWarehouses.length === 0 && (
                <div className="no-data">
                    <p>No warehouses found for the selected criteria.</p>
                </div>
            )}

            {isAdmin && showAddWarehouse && (
                <div className="modal-backdrop" onClick={() => setShowAddWarehouse(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h3>Add Warehouse</h3>
                        <form onSubmit={handleCreateWarehouse}>
                            <div className="form-group">
                                <label>Name *</label>
                                <input
                                    ref={warehouseNameRef}
                                    type="text"
                                    value={newWarehouse.warehouseName}
                                    onChange={(e) => setNewWarehouse({ ...newWarehouse, warehouseName: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Location *</label>
                                <input
                                    ref={warehouseLocationRef}
                                    type="text"
                                    value={newWarehouse.location}
                                    onChange={(e) => setNewWarehouse({ ...newWarehouse, location: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-actions">
                                <button type="button" className="btn-cancel" onClick={() => setShowAddWarehouse(false)}>Cancel</button>
                                <button type="submit" className="btn-submit">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isAdmin && showAddProduct && (
                <div className="modal-backdrop" onClick={() => setShowAddProduct(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h3>Add Product to Warehouse</h3>
                        <form onSubmit={handleInitInventory}>
                            <div className="form-group">
                                <label>Product *</label>
                                <select
                                    ref={productSelectRef}
                                    value={initInventory.productId}
                                    onChange={(e) => setInitInventory({ ...initInventory, productId: e.target.value })}
                                    required
                                >
                                    <option value="">Select a product</option>
                                    {products.map((product) => (
                                        <option key={product.id} value={product.id}>
                                            {product.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Warehouse *</label>
                                <select
                                    ref={warehouseSelectRef}
                                    value={initInventory.warehouseId}
                                    onChange={(e) => setInitInventory({ ...initInventory, warehouseId: e.target.value })}
                                    required
                                >
                                    <option value="">Select a warehouse</option>
                                    {warehouses.map((warehouse) => (
                                        <option key={warehouse.id} value={warehouse.id}>
                                            {warehouse.warehouseName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Initial Quantity *</label>
                                <input
                                    ref={quantityInputRef}
                                    type="number"
                                    min="0"
                                    value={initInventory.initialQuantity}
                                    onChange={(e) => setInitInventory({ ...initInventory, initialQuantity: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-actions">
                                <button type="button" className="btn-cancel" onClick={() => setShowAddProduct(false)}>Cancel</button>
                                <button type="submit" className="btn-submit">Add Product</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WarehouseList;
