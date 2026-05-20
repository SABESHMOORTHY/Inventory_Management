import React, { useState } from 'react';
import './Reports.css';
import config from '../../config';

const Reports = () => {
    const [reportType, setReportType] = useState('stock-level');
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [generated, setGenerated] = useState(false);

    const reportTypes = [
        { value: 'stock-level', label: 'Stock Level Report', description: 'Current inventory levels and stock status' },
        { value: 'sales', label: 'Sales Report', description: 'Sales performance and trends' },
        { value: 'purchase', label: 'Purchase Report', description: 'Purchase orders and supplier analysis' },
        { value: 'inventory-valuation', label: 'Inventory Valuation', description: 'Total inventory value and cost analysis' },
        { value: 'stock-movement', label: 'Stock Movement Report', description: 'Detailed stock movement history' }
    ];

    const getReportEndpoint = () => {
        switch (reportType) {
            case 'stock-level':
                return `${config.API_BASE_URL}/reports/stock`;
            case 'sales':
                return `${config.API_BASE_URL}/reports/sales`;
            case 'purchase':
                return `${config.API_BASE_URL}/reports/purchase`;
            case 'inventory-valuation':
                return `${config.API_BASE_URL}/reports/valuation`;
            case 'stock-movement':
                return `${config.API_BASE_URL}/inventory/movements`;
            default:
                return `${config.API_BASE_URL}/reports/stock`;
        }
    };

    const getCsvEndpoint = () => {
        switch (reportType) {
            case 'stock-level':
                return `${config.API_BASE_URL}/reports/stock.csv`;
            case 'sales':
                return `${config.API_BASE_URL}/reports/sales.csv`;
            case 'purchase':
                return `${config.API_BASE_URL}/reports/purchase.csv`;
            case 'inventory-valuation':
                return `${config.API_BASE_URL}/reports/valuation.csv`;
            default:
                return `${config.API_BASE_URL}/reports/stock.csv`;
        }
    };

    const getExcelEndpoint = () => {
        switch (reportType) {
            case 'stock-level':
                return `${config.API_BASE_URL}/reports/stock.xlsx`;
            case 'sales':
                return `${config.API_BASE_URL}/reports/sales.xlsx`;
            case 'purchase':
                return `${config.API_BASE_URL}/reports/purchase.xlsx`;
            default:
                return `${config.API_BASE_URL}/reports/stock.xlsx`;
        }
    };

    const generateReport = async () => {
        setLoading(true);
        setGenerated(false);

        try {
            const endpoint = getReportEndpoint();
            const response = await fetch(endpoint);
            if (!response.ok) throw new Error('Failed to generate report');
            const data = await response.json();
            setReportData(data);
            setGenerated(true);
        } catch (error) {
            console.error('Error generating report:', error);
            setReportData(null);
            setGenerated(false);
        } finally {
            setLoading(false);
        }
    };

    const downloadBinary = async (url, filename) => {
        const res = await fetch(url);
        if (!res.ok) { alert('Download failed'); return; }
        const blob = await res.blob();
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
    };

    const downloadCsv = async () => {
        const url = getCsvEndpoint();
        await downloadBinary(url, `${reportType}-report.csv`);
    };

    const downloadExcel = async () => {
        const url = getExcelEndpoint();
        await downloadBinary(url, `${reportType}-report.xlsx`);
    };

    const exportReport = (format) => {
        if (format === 'csv') { downloadCsv(); return; }
        if (format === 'xlsx') { downloadExcel(); return; }
        if (!reportData) return;
        const dataStr = JSON.stringify(reportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${reportType}-report.${format}`;
        link.click();
    };

    const renderReportContent = () => {
        if (!reportData) return null;

        switch (reportType) {
            case 'stock-level':
                return (
                    <div className="report-content">
                        <h3>Stock Level Report</h3>
                        <div className="report-summary">
                            <div className="summary-card">
                                <h4>Total Products</h4>
                                <p>{reportData.totalProducts || 0}</p>
                            </div>
                            <div className="summary-card">
                                <h4>Low Stock Items</h4>
                                <p>{reportData.lowStockItems || 0}</p>
                            </div>
                            <div className="summary-card">
                                <h4>Out of Stock</h4>
                                <p>{reportData.outOfStockItems || 0}</p>
                            </div>
                        </div>
                        {reportData.items && Array.isArray(reportData.items) && (
                            <table className="report-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Current Stock</th>
                                        <th>Min Level</th>
                                        <th>Status</th>
                                        <th>Value</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reportData.items.map((item, index) => (
                                        <tr key={index}>
                                            <td>{item.name || '-'}</td>
                                            <td>{item.stock ?? '-'}</td>
                                            <td>{item.minLevel ?? '-'}</td>
                                            <td>
                                                <span className={`status-badge ${item.status || ''}`}>
                                                    {item.status || '-'}
                                                </span>
                                            </td>
                                            <td>{item.value != null ? `$${item.value}` : '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                );

            case 'sales':
                return (
                    <div className="report-content">
                        <h3>Sales Report</h3>
                        <div className="report-summary">
                            <div className="summary-card">
                                <h4>Total Sales</h4>
                                <p>${reportData.totalSales || 0}</p>
                            </div>
                            <div className="summary-card">
                                <h4>Orders</h4>
                                <p>{reportData.totalOrders || 0}</p>
                            </div>
                            <div className="summary-card">
                                <h4>Average Order Value</h4>
                                <p>${reportData.averageOrderValue || 0}</p>
                            </div>
                        </div>
                    </div>
                );

            default:
                return (
                    <div className="report-content">
                        <h3>{reportTypes.find(r => r.value === reportType)?.label}</h3>
                        <pre>{JSON.stringify(reportData, null, 2)}</pre>
                    </div>
                );
        }
    };

    return (
        <div className="reports-container">
            <div className="reports-header">
                <h2>Reports & Analytics</h2>
            </div>

            <div className="reports-controls">
                <div className="control-group">
                    <label>Report Type:</label>
                    <select
                        value={reportType}
                        onChange={(e) => setReportType(e.target.value)}
                        className="report-select"
                    >
                        {reportTypes.map(type => (
                            <option key={type.value} value={type.value}>
                                {type.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="control-group">
                    <label>Date Range:</label>
                    <input
                        type="date"
                        value={dateRange.start}
                        onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                        className="date-input"
                    />
                    <span>to</span>
                    <input
                        type="date"
                        value={dateRange.end}
                        onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                        className="date-input"
                    />
                </div>

                <button
                    onClick={generateReport}
                    disabled={loading}
                    className="btn-generate"
                >
                    {loading ? 'Generating...' : 'Generate Report'}
                </button>
            </div>

            <div className="report-description">
                <p>{reportTypes.find(r => r.value === reportType)?.description}</p>
            </div>

            {generated && reportData && (
                <div className="report-actions">
                    <button onClick={() => exportReport('xlsx')} className="btn-export">
                        Download Excel
                    </button>
                    <button onClick={() => exportReport('csv')} className="btn-export">
                        Download CSV
                    </button>
                    <button onClick={() => exportReport('json')} className="btn-export">
                        Download JSON
                    </button>
                </div>
            )}

            {renderReportContent()}
        </div>
    );
};

export default Reports;
