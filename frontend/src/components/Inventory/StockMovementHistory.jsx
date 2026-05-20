import React, { useState, useEffect } from 'react';
import './Inventory.css';
import './ActivityFeed.css';
import config from '../../config';

const StockMovementHistory = () => {
    const [movements, setMovements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState('all');
    const [dateRange, setDateRange] = useState({ start: '', end: '' });

    useEffect(() => {
        fetchStockMovements();
    }, []);

    const fetchStockMovements = async () => {
        try {
            const response = await fetch(`${config.API_BASE_URL}/inventory/movements`);
            if (!response.ok) throw new Error('Failed to load movements');
            const data = await response.json();
            setMovements(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching stock movements:', error);
            setMovements([]);
        } finally {
            setLoading(false);
        }
    };

    const filteredMovements = movements.filter(movement => {
        const type = (movement.movementType || '').toUpperCase();
        const matchesType = filterType === 'all' || type === filterType;
        const date = movement.date ? new Date(movement.date) : null;
        const startOk = !dateRange.start || (date && date >= new Date(dateRange.start));
        const endOk = !dateRange.end || (date && date <= new Date(dateRange.end));
        return matchesType && startOk && endOk;
    });

    const getTypeConfig = (type) => {
        switch ((type || '').toUpperCase()) {
            case 'IN':         return { icon: '📥', label: 'Stock In',    color: '#10b981', bg: '#ecfdf5', border: '#a7f3d0' };
            case 'OUT':        return { icon: '📤', label: 'Stock Out',   color: '#ef4444', bg: '#fef2f2', border: '#fecaca' };
            case 'ADJUSTMENT': return { icon: '⚖️', label: 'Adjustment', color: '#f59e0b', bg: '#fffbeb', border: '#fde68a' };
            case 'TRANSFER':   return { icon: '🔄', label: 'Transfer',   color: '#3b82f6', bg: '#eff6ff', border: '#bfdbfe' };
            default:           return { icon: '📋', label: type || 'Event', color: '#6b7280', bg: '#f9fafb', border: '#e5e7eb' };
        }
    };

    // "Runway left" = current stock as % of previous stock
    const getRunwayPct = (newStock, prevStock) => {
        const prev = prevStock ?? 0;
        const curr = newStock ?? 0;
        if (prev <= 0) return curr > 0 ? 100 : 0;
        return Math.max(0, Math.min(100, (curr / prev) * 100));
    };

    const formatTimestamp = (dateStr) => {
        if (!dateStr) return { date: '—', time: '' };
        const d = new Date(dateStr);
        return {
            date: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
            time: d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
        };
    };

    if (loading) {
        return <div className="loading">Loading activity feed…</div>;
    }

    return (
        <div className="inventory-container">
            <div className="inventory-header">
                <div>
                    <h2>Live Activity Feed</h2>
                    <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '0.9rem' }}>
                        Real-time stock movement history
                    </p>
                </div>
                <div className="inventory-controls">
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="filter-select"
                    >
                        <option value="all">All Events</option>
                        <option value="IN">Stock In</option>
                        <option value="OUT">Stock Out</option>
                        <option value="ADJUSTMENT">Adjustment</option>
                        <option value="TRANSFER">Transfer</option>
                    </select>
                    <input
                        type="date"
                        value={dateRange.start}
                        onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                        className="date-input"
                    />
                    <input
                        type="date"
                        value={dateRange.end}
                        onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                        className="date-input"
                    />
                </div>
            </div>

            {filteredMovements.length === 0 ? (
                <div className="no-data">
                    <p>No stock movements found for the selected criteria.</p>
                </div>
            ) : (
                <div className="activity-feed">
                    {filteredMovements.map((movement, idx) => {
                        const cfg = getTypeConfig(movement.movementType);
                        const { date, time } = formatTimestamp(movement.date);
                        const runwayPct = getRunwayPct(movement.newStock, movement.previousStock);
                        const qty = movement.quantity || 0;
                        const isPositive = qty > 0;

                        return (
                            <div key={movement.id || idx} className="activity-event">
                                {/* Timeline connector */}
                                <div className="activity-timeline">
                                    <div
                                        className="activity-dot"
                                        style={{ background: cfg.color, boxShadow: `0 0 0 4px ${cfg.border}` }}
                                    >
                                        <span role="img">{cfg.icon}</span>
                                    </div>
                                    {idx < filteredMovements.length - 1 && (
                                        <div className="activity-line" />
                                    )}
                                </div>

                                {/* Event card */}
                                <div
                                    className="activity-card"
                                    style={{ background: cfg.bg, borderColor: cfg.border }}
                                >
                                    <div className="activity-card-top">
                                        <div className="activity-meta">
                                            <span
                                                className="activity-badge"
                                                style={{ background: cfg.color, color: '#fff' }}
                                            >
                                                {cfg.label}
                                            </span>
                                            <span className="activity-product">
                                                {movement.productName || 'Unknown Product'}
                                            </span>
                                        </div>
                                        <div className="activity-timestamp">
                                            <span className="act-date">{date}</span>
                                            <span className="act-time">{time}</span>
                                        </div>
                                    </div>

                                    <div className="activity-numbers">
                                        <div className="act-stat">
                                            <span className="act-label">Change</span>
                                            <span
                                                className="act-value"
                                                style={{ color: isPositive ? '#10b981' : '#ef4444' }}
                                            >
                                                {isPositive ? '+' : ''}{qty}
                                            </span>
                                        </div>
                                        <div className="act-stat">
                                            <span className="act-label">Before</span>
                                            <span className="act-value">{movement.previousStock ?? '—'}</span>
                                        </div>
                                        <div className="act-stat">
                                            <span className="act-label">After</span>
                                            <span className="act-value">{movement.newStock ?? '—'}</span>
                                        </div>
                                        {movement.reference && (
                                            <div className="act-stat">
                                                <span className="act-label">Ref</span>
                                                <span className="act-value ref">{movement.reference}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Runway Left depletion bar */}
                                    <div className="runway-container">
                                        <div className="runway-label">
                                            <span>Runway Left</span>
                                            <span style={{ color: runwayPct < 25 ? '#ef4444' : '#6b7280' }}>
                                                {runwayPct.toFixed(0)}%
                                            </span>
                                        </div>
                                        <div className="runway-track">
                                            <div
                                                className={`runway-bar ${runwayPct < 25 ? 'critical' : runwayPct < 50 ? 'warning' : 'safe'}`}
                                                style={{ width: `${runwayPct}%` }}
                                            />
                                        </div>
                                        {movement.notes && (
                                            <p className="activity-notes">{movement.notes}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default StockMovementHistory;
