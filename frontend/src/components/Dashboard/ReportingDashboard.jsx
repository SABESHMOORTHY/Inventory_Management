import React, { useState, useEffect } from 'react';
import './ReportingDashboard.css';
import config from '../../config';
import PressureGaugeCard from './PressureGaugeCard';

const ReportingDashboard = () => {
    const [dashboardData, setDashboardData] = useState({
        totalStockValue: 0,
        lowStockItems: [],
        inventoryTrends: [],
        categoryBreakdown: [],
        warehouseStats: []
    });
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState('');
    const [selectedTimeRange, setSelectedTimeRange] = useState('30');

    useEffect(() => {
        const role = localStorage.getItem('userRole');
        setUserRole(role);
        if (role === 'ADMIN' || role === 'INVENTORY_MANAGER') {
            fetchDashboardData();
        }
    }, [selectedTimeRange]);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            // Fetch inventory data
            const inventoryResponse = await fetch(`${config.API_BASE_URL}/inventory/stock`);
            const inventoryData = await inventoryResponse.json();

            // Fetch warehouse data
            const warehouseResponse = await fetch(`${config.API_BASE_URL}/warehouses`);
            const warehouseData = await warehouseResponse.json();

            // Process data for dashboard
            const processedData = processInventoryData(inventoryData, warehouseData);
            setDashboardData(processedData);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const processInventoryData = (inventory, warehouses) => {
        const totalStockValue = inventory.reduce((total, item) => {
            const price = item.unitPrice || 0;
            const quantity = item.quantity || 0;
            return total + (price * quantity);
        }, 0);

        const lowStockItems = inventory.filter(item => {
            const quantity = item.quantity || 0;
            const minStock = item.minStockLevel || 0;
            return quantity <= minStock && quantity > 0;
        });

        const categoryBreakdown = inventory.reduce((acc, item) => {
            const category = item.category || 'Uncategorized';
            if (!acc[category]) {
                acc[category] = { count: 0, value: 0 };
            }
            acc[category].count += 1;
            acc[category].value += (item.unitPrice || 0) * (item.quantity || 0);
            return acc;
        }, {});

        const warehouseStats = warehouses.map(warehouse => {
            const warehouseItems = inventory.filter(item => item.warehouseId === warehouse.id);
            const totalItems = warehouseItems.length;
            const totalValue = warehouseItems.reduce((sum, item) =>
                sum + ((item.unitPrice || 0) * (item.quantity || 0)), 0);

            return {
                name: warehouse.warehouseName || warehouse.name,
                totalItems,
                totalValue,
                capacity: warehouse.capacity || 0,
                utilization: warehouse.currentStock || 0
            };
        });

        return {
            totalStockValue,
            lowStockItems,
            categoryBreakdown: Object.entries(categoryBreakdown).map(([name, data]) => ({
                name,
                ...data
            })),
            warehouseStats
        };
    };

    const exportReport = (type) => {
        const data = dashboardData;
        let csvContent = '';

        switch (type) {
            case 'inventory':
                csvContent = generateInventoryReport();
                break;
            case 'lowstock':
                csvContent = generateLowStockReport();
                break;
            case 'warehouse':
                csvContent = generateWarehouseReport();
                break;
            default:
                csvContent = generateFullReport();
        }

        downloadCSV(csvContent, `${type}_report_${new Date().toISOString().split('T')[0]}.csv`);
    };

    const generateInventoryReport = () => {
        let csv = 'Category,Item Count,Total Value\n';
        dashboardData.categoryBreakdown.forEach(category => {
            csv += `${category.name},${category.count},${category.value.toFixed(2)}\n`;
        });
        return csv;
    };

    const generateLowStockReport = () => {
        let csv = 'Product Name,Current Stock,Min Stock Level,Status\n';
        dashboardData.lowStockItems.forEach(item => {
            csv += `${item.productName || 'N/A'},${item.quantity || 0},${item.minStockLevel || 0},Low Stock\n`;
        });
        return csv;
    };

    const generateWarehouseReport = () => {
        let csv = 'Warehouse,Total Items,Total Value,Capacity,Utilization\n';
        dashboardData.warehouseStats.forEach(warehouse => {
            csv += `${warehouse.name},${warehouse.totalItems},${warehouse.totalValue.toFixed(2)},${warehouse.capacity},${warehouse.utilization}\n`;
        });
        return csv;
    };

    const generateFullReport = () => {
        let csv = 'Report Type,Total Stock Value,Low Stock Items Count,Categories Count,Warehouses Count\n';
        csv += `Full Report,${dashboardData.totalStockValue.toFixed(2)},${dashboardData.lowStockItems.length},${dashboardData.categoryBreakdown.length},${dashboardData.warehouseStats.length}\n`;
        return csv;
    };

    const downloadCSV = (csvContent, filename) => {
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (userRole !== 'ADMIN' && userRole !== 'INVENTORY_MANAGER') {
        return (
            <div className="dashboard-container">
                <div className="access-denied">
                    <h2>Access Denied</h2>
                    <p>Only Administrators and Inventory Managers can access the reporting dashboard.</p>
                </div>
            </div>
        );
    }

    if (loading) {
        return <div className="loading">Loading dashboard data...</div>;
    }

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <h2>Inventory Reporting Dashboard</h2>
                <div className="dashboard-controls">
                    <select
                        value={selectedTimeRange}
                        onChange={(e) => setSelectedTimeRange(e.target.value)}
                        className="time-range-select"
                    >
                        <option value="7">Last 7 days</option>
                        <option value="30">Last 30 days</option>
                        <option value="90">Last 90 days</option>
                    </select>
                    <button onClick={fetchDashboardData} className="btn-refresh">
                        Refresh Data
                    </button>
                </div>
            </div>

            {/* Key Metrics Cards */}
            <div className="metrics-grid">
                <div className="metric-card">
                    <div className="metric-icon">💰</div>
                    <div className="metric-content">
                        <h3>Total Stock Value</h3>
                        <div className="metric-value">${dashboardData.totalStockValue.toFixed(2)}</div>
                    </div>
                </div>

                <div className="metric-card alert">
                    <div className="metric-icon">⚠️</div>
                    <div className="metric-content">
                        <h3>Low Stock Alerts</h3>
                        <div className="metric-value">{dashboardData.lowStockItems.length}</div>
                    </div>
                </div>

                <div className="metric-card">
                    <div className="metric-icon">📦</div>
                    <div className="metric-content">
                        <h3>Categories</h3>
                        <div className="metric-value">{dashboardData.categoryBreakdown.length}</div>
                    </div>
                </div>

                <div className="metric-card">
                    <div className="metric-icon">🏢</div>
                    <div className="metric-content">
                        <h3>Warehouses</h3>
                        <div className="metric-value">{dashboardData.warehouseStats.length}</div>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="charts-grid">
                {/* Category Breakdown Chart */}
                <div className="chart-container">
                    <h3>Inventory by Category</h3>
                    <div className="simple-bar-chart">
                        {dashboardData.categoryBreakdown.map((category, index) => (
                            <div key={index} className="bar-item">
                                <div className="bar-label">{category.name}</div>
                                <div className="bar-container">
                                    <div
                                        className="bar-fill"
                                        style={{
                                            width: `${(category.count / Math.max(...dashboardData.categoryBreakdown.map(c => c.count))) * 100}%`
                                        }}
                                    ></div>
                                    <span className="bar-value">{category.count}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Warehouse Utilization Grid (Concept 1 Heat Map Adaptation) */}
                <div className="chart-container">
                    <h3>Warehouse Utilization Grid</h3>
                    <div className="warehouse-utilization-grid">
                        {dashboardData.warehouseStats.map((warehouse, index) => {
                            const utilizationPct = warehouse.capacity > 0
                                ? (warehouse.utilization / warehouse.capacity) * 100
                                : 0;
                            let statusClass = 'healthy';
                            if (utilizationPct > 90) statusClass = 'critical';
                            else if (utilizationPct > 75) statusClass = 'warning';

                            return (
                                <div key={index} className={`warehouse-bay ${statusClass}`}>
                                    <div className="bay-header">
                                        <span className="bay-name">{warehouse.name}</span>
                                        <span className="bay-pct">{utilizationPct.toFixed(0)}%</span>
                                    </div>
                                    <div className="bay-visual">
                                        <div
                                            className="bay-fill"
                                            style={{ height: `${utilizationPct}%` }}
                                        ></div>
                                    </div>
                                    <div className="bay-stats">
                                        {warehouse.utilization} / {warehouse.capacity} units
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Pressure Gauge Cards for Low Stock (Concept 3) */}
            {dashboardData.lowStockItems.length > 0 && (
                <div className="alerts-section">
                    <h3>Critical Stock Watchlist</h3>
                    <div className="pressure-gauges-grid">
                        {dashboardData.lowStockItems.slice(0, 12).map((item, index) => (
                            <PressureGaugeCard key={index} item={item} />
                        ))}
                    </div>
                </div>
            )}

            {/* Export Section */}
            <div className="export-section">
                <h3>Export Reports</h3>
                <div className="export-buttons">
                    <button className="btn-export primary" onClick={() => exportReport('full')}>
                        Full Report
                    </button>
                    <button className="btn-export" onClick={() => exportReport('inventory')}>
                        Inventory Summary
                    </button>
                    <button className="btn-export" onClick={() => exportReport('lowstock')}>
                        Low Stock Alerts
                    </button>
                    <button className="btn-export" onClick={() => exportReport('warehouse')}>
                        Warehouse Statistics
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ReportingDashboard;
