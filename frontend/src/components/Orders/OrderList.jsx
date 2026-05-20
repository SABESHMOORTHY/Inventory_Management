import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Orders.css';
import config from '../../config';

const OrderList = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [orderType, setOrderType] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [viewOrder, setViewOrder] = useState(null);
    const [busyId, setBusyId] = useState(null);

    const userRole = (localStorage.getItem('userRole') || '').toUpperCase();

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await fetch(`${config.API_BASE_URL}/orders`);
            if (!response.ok) {
                setOrders([]);
            } else {
                const data = await response.json();
                setOrders(Array.isArray(data) ? data : []);
            }
        } catch (error) {
            console.warn('Orders API not available, showing empty list');
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchOrderById = async (id) => {
        try {
            const res = await fetch(`${config.API_BASE_URL}/orders/${id}`);
            if (res.ok) {
                return await res.json();
            }
        } catch (e) {
            console.error('Failed to fetch order', e);
        }
        return null;
    };

    const updateOrderStatus = async (order, status) => {
        setBusyId(order.id);
        try {
            const res = await fetch(`${config.API_BASE_URL}/orders/${order.id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                alert(`Failed to update status: ${err.error || res.status}`);
                return;
            }
            const updated = await res.json();

            if (status === 'COMPLETED' && (updated.orderType || order.orderType) === 'SALES') {
                await generateInvoice(updated.id);
            }

            setOrders(prev => prev.map(o => (o.id === updated.id ? { ...o, ...updated } : o)));
            alert(`Order ${updated.orderNumber || updated.id} updated to ${status}`);
        } catch (e) {
            alert('Network error updating order');
        } finally {
            setBusyId(null);
        }
    };

    const handleDeleteOrder = async (orderId) => {
        if (!(userRole === 'ADMIN' || userRole === 'INVENTORY_MANAGER')) {
            alert('Only administrators and inventory managers can delete orders');
            return;
        }

        const confirmDelete = window.confirm('Are you sure you want to delete this order? This action cannot be undone.');
        if (!confirmDelete) return;

        setBusyId(orderId);

        try {
            const response = await fetch(`${config.API_BASE_URL}/orders/${orderId}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || 'Failed to delete order');
            }

            // Remove order from local state
            setOrders(prev => prev.filter(o => o.id !== orderId));
            alert('Order deleted successfully');
        } catch (error) {
            alert(`Failed to delete order: ${error.message}`);
            console.error('Error deleting order:', error);
        } finally {
            setBusyId(null);
        }
    };

    const generateInvoice = async (orderId) => {
        try {
            const res = await fetch(`${config.API_BASE_URL}/orders/${orderId}/generate-invoice`, {
                method: 'POST'
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                console.warn('Failed to generate invoice', err);
                return null;
            }
            const updated = await res.json();
            setOrders(prev => prev.map(o => (o.id === updated.id ? { ...o, ...updated } : o)));
            return updated;
        } catch (e) {
            console.error('Invoice generation failed', e);
            return null;
        }
    };

    const openView = async (order) => {
        const fresh = await fetchOrderById(order.id);
        setViewOrder(fresh || order);
    };

    const closeView = () => setViewOrder(null);

    const filteredOrders = orders.filter(order => {
        const matchesType = orderType === 'all' || order.orderType === orderType;
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        const orderNumber = (order.orderNumber || '').toLowerCase();
        const supplier = (order.supplierName || '').toLowerCase();
        const customer = (order.customerName || '').toLowerCase();
        const matchesSearch = orderNumber.includes(searchTerm.toLowerCase()) ||
            supplier.includes(searchTerm.toLowerCase()) ||
            customer.includes(searchTerm.toLowerCase());
        return matchesType && matchesStatus && matchesSearch;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'PENDING': return '#ffc107';
            case 'APPROVED': return '#17a2b8';
            case 'IN_PROGRESS': return '#007bff';
            case 'COMPLETED': return '#28a745';
            case 'CANCELLED': return '#dc3545';
            default: return '#6c757d';
        }
    };

    const getOrderTypeLabel = (type) => {
        return type === 'PURCHASE' ? 'Purchase Order' : 'Sales Order';
    };

    if (loading) {
        return <div className="loading">Loading orders...</div>;
    }

    return (
        <div className="orders-container">
            <div className="orders-header">
                <h2>Orders Management</h2>
                <div className="orders-primary-action">
                    <Link to="/orders/create" className="btn-primary-action">Create Order</Link>
                </div>
            </div>
            
            <div className="orders-controls" style={{ marginBottom: '20px', display: 'flex', gap: '15px' }}>
                <input
                    type="text"
                    placeholder="Search orders..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                />
                <select
                    value={orderType}
                    onChange={(e) => setOrderType(e.target.value)}
                    className="filter-select"
                >
                    <option value="all">All Orders</option>
                    <option value="PURCHASE">Purchase Orders</option>
                    <option value="SALES">Sales Orders</option>
                </select>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="filter-select"
                >
                    <option value="all">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                </select>
            </div>

            <div className="orders-table-container">
                <table className="orders-table">
                    <thead>
                        <tr>
                            <th>Order Number</th>
                            <th>Type</th>
                            <th>Date</th>
                            <th>Supplier/Customer</th>
                            <th>Total Amount</th>
                            <th>Status</th>
                            <th>Items</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOrders.map((order) => (
                            <tr key={order.id}>
                                <td>{order.orderNumber || '-'}</td>
                                <td>
                                    <span className={`order-type-badge ${(order.orderType || 'purchase').toLowerCase()}`}>
                                        {getOrderTypeLabel(order.orderType || 'PURCHASE')}
                                    </span>
                                </td>
                                <td>{order.orderDate ? new Date(order.orderDate).toLocaleDateString() : '-'}</td>
                                <td>
                                    {(order.orderType === 'PURCHASE' ? order.supplierName : order.customerName) || '-'}
                                </td>
                                <td>{order.totalAmount != null ? `$${Number(order.totalAmount).toFixed(2)}` : '-'}</td>
                                <td>
                                    <span
                                        className="status-badge"
                                        style={{ backgroundColor: getStatusColor(order.status || '') }}
                                    >
                                        {(order.status || 'UNKNOWN').replace('_', ' ')}
                                    </span>
                                </td>
                                <td>{order.itemCount || 0} items</td>
                                <td style={{ display: 'flex', gap: '5px' }}>
                                    <button className="btn-view" onClick={() => openView(order)}>View</button>
                                    {order.status === 'PENDING' && (
                                        <>
                                            <button className="btn-approve" disabled={busyId === order.id} onClick={() => updateOrderStatus(order, 'APPROVED')}>Approve</button>
                                            <button className="btn-cancel" disabled={busyId === order.id} onClick={() => updateOrderStatus(order, 'CANCELLED')}>Cancel</button>
                                        </>
                                    )}
                                    {order.status === 'APPROVED' && (
                                        <button className="btn-receive" disabled={busyId === order.id} onClick={() => updateOrderStatus(order, 'COMPLETED')}>{busyId === order.id ? 'Processing...' : 'Receive'}</button>
                                    )}

                                    {(userRole === 'ADMIN' || userRole === 'INVENTORY_MANAGER') && order.status !== 'COMPLETED' && order.status !== 'CANCELLED' && (
                                        <button
                                            className="btn-delete"
                                            disabled={busyId === order.id}
                                            onClick={() => handleDeleteOrder(order.id)}
                                            style={{
                                                background: '#dc3545',
                                                color: 'white',
                                                border: 'none',
                                                padding: '4px 8px',
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                marginLeft: '4px'
                                            }}
                                        >
                                            {busyId === order.id ? 'Processing...' : 'Delete'}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {filteredOrders.length === 0 && (
                <div className="no-data">
                    <p>No orders found for the selected criteria.</p>
                </div>
            )}

            {viewOrder && (
                <div className="modal-overlay" onClick={closeView}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px', padding: '20px' }}>
                        <h3 style={{ marginTop: 0, marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>Order Details - {viewOrder.orderNumber || viewOrder.id}</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div><strong>Type:</strong> {getOrderTypeLabel(viewOrder.orderType)}</div>
                            <div><strong>Status:</strong> {viewOrder.status}</div>
                            <div><strong>Date:</strong> {viewOrder.orderDate ? new Date(viewOrder.orderDate).toLocaleDateString() : '-'}</div>
                            <div><strong>Total:</strong> {viewOrder.totalAmount != null ? `$${Number(viewOrder.totalAmount).toFixed(2)}` : '-'}</div>
                            <div><strong>Customer:</strong> {viewOrder.customerName || '-'}</div>
                            <div><strong>Supplier:</strong> {viewOrder.supplierName || '-'}</div>
                            <div><strong>Invoice #:</strong> {viewOrder.invoiceNumber || '-'}</div>
                            <div><strong>Invoice Status:</strong> {viewOrder.invoiceStatus || '-'}</div>
                        </div>
                        <div style={{ marginTop: '25px', textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                            {viewOrder.status === 'COMPLETED' && viewOrder.orderType === 'SALES' && (
                                <button className="btn-approve" onClick={async () => { await generateInvoice(viewOrder.id); const fresh = await fetchOrderById(viewOrder.id); setViewOrder(fresh || viewOrder); }}>Generate Invoice</button>
                            )}
                            <button className="btn-cancel" onClick={closeView}>Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrderList;
