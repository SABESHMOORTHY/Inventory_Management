import React, { useState, useEffect, useRef } from 'react';
import './Supplier.css';
import './SupplierProductAssociation.css';
import config from '../../config';

const SupplierList = () => {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    // useRef hooks for form elements
    const searchInputRef = useRef(null);
    const filterSelectRef = useRef(null);
    const supplierNameRef = useRef(null);
    const contactPersonRef = useRef(null);
    const emailRef = useRef(null);
    const phoneRef = useRef(null);
    const addressRef = useRef(null);
    const tableRef = useRef(null);
    const formRef = useRef(null);

    const [showForm, setShowForm] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState(null);
    const [formData, setFormData] = useState({ supplierName: '', contactPerson: '', email: '', phone: '', address: '' });
    const [associatedProducts, setAssociatedProducts] = useState([]);
    const [loadingAssociatedProducts, setLoadingAssociatedProducts] = useState(false);
    const [assocSupplierId, setAssocSupplierId] = useState(null);
    const [selectedProducts, setSelectedProducts] = useState([]);
    const [availableProducts, setAvailableProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(false);
    const [viewingSupplier, setViewingSupplier] = useState(null);
    // Auto-focus search input when component mounts
    useEffect(() => {
        if (searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, []);

    // Clear search and filters using useRef
    const clearFilters = () => {
        setSearchTerm('');
        setFilterStatus('all');
        if (searchInputRef.current) {
            searchInputRef.current.focus();
        }
    };

    // Clear form using useRef
    const clearForm = () => {
        setFormData({ supplierName: '', contactPerson: '', email: '', phone: '', address: '' });
        setEditingSupplier(null);
        if (supplierNameRef.current) {
            supplierNameRef.current.focus();
        }
    };

    // Validate form using useRef
    const validateForm = () => {
        if (!formData.supplierName.trim()) {
            alert('Error: Please enter supplier name');
            supplierNameRef.current?.focus();
            return false;
        }
        if (!formData.contactPerson.trim()) {
            alert('Error: Please enter contact person');
            contactPersonRef.current?.focus();
            return false;
        }
        if (!formData.email.trim()) {
            alert('Error: Please enter email');
            emailRef.current?.focus();
            return false;
        }
        if (!formData.phone.trim()) {
            alert('Error: Please enter phone number');
            phoneRef.current?.focus();
            return false;
        }
        return true;
    };

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const fetchSuppliers = async () => {
        try {
            const response = await fetch(`${config.API_BASE_URL}/suppliers`);
            if (!response.ok) throw new Error('Failed to load suppliers');
            const data = await response.json();
            setSuppliers(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching suppliers:', error);
            setSuppliers([]);
        } finally {
            setLoading(false);
        }
    };

    const filteredSuppliers = suppliers.filter(supplier => {
        const name = (supplier.name || '').toLowerCase();
        const email = (supplier.email || '').toLowerCase();
        const phone = (supplier.phone || '');
        const matchesSearch = name.includes(searchTerm.toLowerCase()) ||
            email.includes(searchTerm.toLowerCase()) ||
            phone.includes(searchTerm);
        const matchesStatus = filterStatus === 'all' || supplier.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const getStatusColor = (status) => {
        return status === 'ACTIVE' ? '#28a745' : '#dc3545';
    };

    const openCreate = () => { setEditingSupplier(null); setFormData({ supplierName: '', contactPerson: '', email: '', phone: '', address: '' }); setShowForm(true); };
    const openEdit = async (s) => {
        setEditingSupplier(s);
        setFormData({ supplierName: s.name || '', contactPerson: s.contactPerson || '', email: s.email || '', phone: s.phone || '', address: s.address || '' });
        setShowForm(true);
    };
    const closeForm = () => setShowForm(false);
    const openViewModal = async (supplier) => {
        setViewingSupplier(supplier);
        setLoadingAssociatedProducts(true);
        try {
            const response = await fetch(`${config.API_BASE_URL}/suppliers/${supplier.id}/products`);
            if (!response.ok) {
                throw new Error('Failed to fetch associated products');
            }
            const data = await response.json();
            // Assuming the API returns an object with a list of product objects
            setAssociatedProducts(data.products || []);
        } catch (error) {
            console.error('Error fetching associated products:', error);
            setAssociatedProducts([]);
        } finally {
            setLoadingAssociatedProducts(false);
        }
    };

    const closeViewModal = () => {
        setViewingSupplier(null);
        setAssociatedProducts([]);
    };
    const submitForm = async (e) => {
        e.preventDefault();
        const payload = { ...formData };
        const opts = {
            method: editingSupplier ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        };
        const url = editingSupplier ? `${config.API_BASE_URL}/suppliers/${editingSupplier.id}` : `${config.API_BASE_URL}/suppliers`;
        const res = await fetch(url, opts);
        if (!res.ok) {
            alert('Failed to save supplier');
            return;
        }
        setShowForm(false);
        fetchSuppliers();
    };

    const deleteSupplier = async (id) => {
        if (!window.confirm('Delete this supplier?')) return;
        try {
            const res = await fetch(`${config.API_BASE_URL}/suppliers/${id}`, { method: 'DELETE' });
            if (!res.ok) {
                const errorText = await res.text();
                console.error('Failed to delete supplier. Status:', res.status, 'Response:', errorText);
                alert(`Error: Failed to delete supplier. Status: ${res.status}. Check console for details.`);
                return;
            }
            fetchSuppliers();
        } catch (error) {
            console.error('Error deleting supplier:', error);
            alert('An error occurred while deleting the supplier. Check console for details.');
        }
    };
    const openAssociate = async (s) => {
        setAssocSupplierId(s.id);
        setLoadingProducts(true);

        try {
            // Fetch all available products
            const productsRes = await fetch(`${config.API_BASE_URL}/products`);
            const productsData = await productsRes.json();
            setAvailableProducts(productsData || []);

            // Fetch supplier's currently assigned products
            const supplierProductsRes = await fetch(`${config.API_BASE_URL}/suppliers/${s.id}/products`);
            const supplierData = await supplierProductsRes.json();
            const assignedIds = Array.isArray(supplierData.productIds) ? supplierData.productIds : [];

            // Mark products that are already assigned to this supplier
            setSelectedProducts(assignedIds);
        } catch (error) {
            console.error('Error fetching products:', error);
            setAvailableProducts([]);
            setSelectedProducts([]);
        } finally {
            setLoadingProducts(false);
        }
    };

    const saveAssociation = async () => {
        try {
            const res = await fetch(`${config.API_BASE_URL}/suppliers/${assocSupplierId}/products`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ productIds: selectedProducts })
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ message: 'Failed to save product associations' }));
                alert(`Error: ${errorData.message}`);
                return;
            }

            alert('Product associations saved successfully');
            setAssocSupplierId(null);
            setSelectedProducts([]);
            setAvailableProducts([]);
        } catch (error) {
            console.error('Error saving product associations:', error);
            alert('An error occurred while saving product associations');
        }
    };
    if (loading) {
        return <div className="loading">Loading suppliers...</div>;
    }

    return (
        <div className="suppliers-container">
            <div className="suppliers-header">
                <h2>Supplier Management</h2>
                <div className="suppliers-controls">
                    <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Search suppliers..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                    <select
                        ref={filterSelectRef}
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="filter-select"
                    >
                        <option value="all">All Status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>
                    {(localStorage.getItem('userRole') === 'ADMIN' || localStorage.getItem('userRole') === 'INVENTORY_MANAGER') && (
                        <button className="btn-add" onClick={openCreate}>Add Supplier</button>
                    )}
                </div>
            </div>

            <div className="suppliers-table-container">
                <table ref={tableRef} className="suppliers-table">
                    <thead>
                        <tr>
                            <th>Supplier ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Address</th>
                            <th>Status</th>
                            <th>Total Orders</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredSuppliers.map((supplier) => (
                            <tr key={supplier.id}>
                                <td>{supplier.supplierCode || supplier.id}</td>
                                <td>{supplier.name || '-'}</td>
                                <td>{supplier.email || '-'}</td>
                                <td>{supplier.phone || '-'}</td>
                                <td>{supplier.address || '-'}</td>
                                <td>
                                    <span
                                        className="status-badge"
                                        style={{ backgroundColor: getStatusColor(supplier.status || 'ACTIVE') }}
                                    >
                                        {supplier.status || 'ACTIVE'}
                                    </span>
                                </td>
                                <td>{supplier.totalOrders || 0}</td>
                                <td>
                                    <button className="btn-view" onClick={() => openAssociate(supplier)}>Products</button>
                                    <button className="btn-view" onClick={() => openViewModal(supplier)}>View</button>
                                    {(localStorage.getItem('userRole') === 'ADMIN' || localStorage.getItem('userRole') === 'INVENTORY_MANAGER') && (
                                        <>
                                            <button className="btn-edit" onClick={() => openEdit(supplier)}>Edit</button>
                                            <button className="btn-delete" onClick={() => deleteSupplier(supplier.id)}>Delete</button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {filteredSuppliers.length === 0 && (
                <div className="no-data">
                    <p>No suppliers found for the selected criteria.</p>
                </div>
            )}

            {showForm && (
                <div className="modal-backdrop" onClick={closeForm}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h3>{editingSupplier ? 'Edit Supplier' : 'Add Supplier'}</h3>
                        <form ref={formRef} onSubmit={submitForm}>
                            <div className="form-group">
                                <label>Name *</label>
                                <input ref={supplierNameRef} value={formData.supplierName} onChange={e => setFormData({ ...formData, supplierName: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Contact Person</label>
                                <input ref={contactPersonRef} value={formData.contactPerson} onChange={e => setFormData({ ...formData, contactPerson: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input ref={emailRef} type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Phone</label>
                                <input ref={phoneRef} value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Address</label>
                                <textarea ref={addressRef} value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
                            </div>
                            <div className="form-actions">
                                <button type="button" className="btn-cancel" onClick={closeForm}>Cancel</button>
                                <button type="submit" className="btn-submit">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {viewingSupplier && (
                <div className="modal-backdrop" onClick={closeViewModal}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h3>Supplier Details</h3>
                        <div className="supplier-details-content">
                            <p><strong>Supplier ID:</strong> {viewingSupplier.supplierCode || viewingSupplier.id}</p>
                            <p><strong>Name:</strong> {viewingSupplier.name}</p>
                            <p><strong>Email:</strong> {viewingSupplier.email}</p>
                            <p><strong>Phone:</strong> {viewingSupplier.phone}</p>
                            <p><strong>Address:</strong> {viewingSupplier.address}</p>
                            <p><strong>Status:</strong> <span className="status-badge" style={{ backgroundColor: getStatusColor(viewingSupplier.status || 'ACTIVE') }}>{viewingSupplier.status || 'ACTIVE'}</span></p>
                            <p><strong>Total Orders:</strong> {viewingSupplier.totalOrders || 0}</p>
                        </div>
                        <div className="associated-products-container">
                            <h4>Associated Products</h4>
                            {loadingAssociatedProducts ? (
                                <div className="loading-products">Loading products...</div>
                            ) : (
                                associatedProducts.length > 0 ? (
                                    <ul className="associated-products-list">
                                        {associatedProducts.map(product => (
                                            <li key={product.id}>{product.name}</li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p>No products associated with this supplier.</p>
                                )
                            )}
                        </div>
                        <div className="form-actions">
                            <button type="button" className="btn-cancel" onClick={closeViewModal}>Close</button>
                        </div>
                    </div>
                </div>
            )}
            {assocSupplierId && (
                <div className="modal-backdrop" onClick={() => {
                    setAssocSupplierId(null);
                    setSelectedProducts([]);
                    setAvailableProducts([]);
                }}>
                    <div className="modal product-association-modal" onClick={(e) => e.stopPropagation()}>
                        <h3>Associate Products with Supplier</h3>
                        {loadingProducts ? (
                            <div className="loading-products">Loading products...</div>
                        ) : (
                            <>
                                <div className="product-selection-container">
                                    {availableProducts.length === 0 ? (
                                        <p>No products available in the system.</p>
                                    ) : (
                                        <>
                                            <p>Select products to associate with this supplier:</p>
                                            <div className="product-list">
                                                {availableProducts.map(product => (
                                                    <div key={product.id} className="product-item">
                                                        <label className="product-checkbox">
                                                            <input
                                                                type="checkbox"
                                                                checked={selectedProducts.includes(product.id)}
                                                                onChange={() => {
                                                                    if (selectedProducts.includes(product.id)) {
                                                                        setSelectedProducts(selectedProducts.filter(id => id !== product.id));
                                                                    } else {
                                                                        setSelectedProducts([...selectedProducts, product.id]);
                                                                    }
                                                                }}
                                                            />
                                                            <span className="product-name">{product.name}</span>
                                                            <span className="product-description">{product.description}</span>
                                                        </label>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="selected-count">
                                                {selectedProducts.length} product(s) selected
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="form-actions">
                                    <button
                                        type="button"
                                        className="btn-cancel"
                                        onClick={() => {
                                            setAssocSupplierId(null);
                                            setSelectedProducts([]);
                                            setAvailableProducts([]);
                                        }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        className="btn-submit"
                                        onClick={saveAssociation}
                                        disabled={availableProducts.length === 0}
                                    >
                                        Save Associations
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SupplierList;
