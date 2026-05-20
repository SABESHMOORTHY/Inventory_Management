import React, { useState, useEffect } from 'react';
import './Inventory.css';
import config from '../../config';

const StockHistoryDisplay = () => {
    const [stockHistory, setStockHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    // Get user role from localStorage
    const userRole = localStorage.getItem('userRole');
    const userId = localStorage.getItem('userId');
    const isAdmin = userRole === 'ADMIN';
    const isInventoryManager = userRole === 'INVENTORY_MANAGER' || userRole === 'MANAGER' || userRole === 'WAREHOUSE_MANAGER';
    const canDeleteStock = isAdmin || isInventoryManager;

    // Debug logging
    console.log('Current user role:', userRole);

    useEffect(() => {
        fetchStockHistory();
    }, [refreshTrigger]);

    const fetchStockHistory = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await fetch(`${config.API_BASE_URL}/inventory/history`);
            if (!response.ok) throw new Error('Failed to load stock history');
            const data = await response.json();
            setStockHistory(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error fetching stock history:', err);
            setError('Failed to load stock history. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (historyId) => {
        if (!canDeleteStock) return;
        if (!window.confirm('Are you sure you want to delete this stock history record?')) return;

        try {
            const response = await fetch(`${config.API_BASE_URL}/inventory/history/${historyId}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' }
            });
            if (!response.ok) throw new Error('Failed to delete record');
            // Refresh after delete
            setRefreshTrigger(prev => prev + 1);
        } catch (err) {
            console.error('Error deleting stock history:', err);
            setError('Failed to delete record. Please try again.');
        }
    };

    const getAdjustmentTypeClass = (type) => {
        if (!type) return '';
        const upper = type.toUpperCase();
        if (upper === 'ADD' || upper === 'ADDITION') return 'status-badge in-stock';
        if (upper === 'SUBTRACT' || upper === 'SUBTRACTION' || upper === 'REMOVE') return 'status-badge out-of-stock';
        return 'status-badge pending';
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        try {
            return new Date(dateStr).toLocaleString();
        } catch {
            return dateStr;
        }
    };

    if (loading) {
        return <div className="loading">Loading stock history...</div>;
    }

    return (
        <div className="inventory-container">
            <div className="inventory-header">
                <h2>Stock Adjustment History</h2>
                <div className="inventory-controls">
                    <button
                        className="btn-refresh"
                        onClick={() => setRefreshTrigger(prev => prev + 1)}
                    >
                        Refresh
                    </button>
                </div>
            </div>

            {error && (
                <div className="message error">{error}</div>
            )}

            {stockHistory.length === 0 ? (
                <div className="no-data">
                    <p>No stock adjustment history found.</p>
                </div>
            ) : (
                <div className="inventory-table-container">
                    <table className="inventory-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Product</th>
                                <th>Adjustment Type</th>
                                <th>Quantity</th>
                                <th>Previous Stock</th>
                                <th>New Stock</th>
                                <th>Reason</th>
                                <th>Adjusted By</th>
                                {canDeleteStock && <th>Actions</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {stockHistory.map((record) => (
                                <tr key={record.id}>
                                    <td>{formatDate(record.date || record.createdAt)}</td>
                                    <td>
                                        {record.productName ||
                                            (record.product && record.product.name) ||
                                            record.productId ||
                                            '-'}
                                    </td>
                                    <td>
                                        <span className={getAdjustmentTypeClass(record.adjustmentType)}>
                                            {record.adjustmentType || '-'}
                                        </span>
                                    </td>
                                    <td>{record.quantity ?? '-'}</td>
                                    <td>{record.previousStock ?? '-'}</td>
                                    <td>{record.newStock ?? '-'}</td>
                                    <td>{record.reason || '-'}</td>
                                    <td>{record.adjustedBy || record.userId || '-'}</td>
                                    {canDeleteStock && (
                                        <td>
                                            <button
                                                className="btn-delete"
                                                onClick={() => handleDelete(record.id)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default StockHistoryDisplay;
