import React from 'react';
import './PressureGaugeCard.css';

const PressureGaugeCard = ({ item }) => {
    // Current stock vs Min stock
    const qty = item.quantity || 0;
    const min = item.minStockLevel || 1; // avoid div by 0

    // Pressure calculation: 
    // 0 pressure = double the min stock
    // 100 pressure = 0 stock
    // Needle angle from -90deg (0 pressure) to +90deg (100 pressure)
    
    let pressureRatio = 0;
    if (qty <= 0) {
        pressureRatio = 1; // Max pressure
    } else if (qty <= min) {
        // Between 0 and min stock
        pressureRatio = 0.5 + (0.5 * (1 - (qty / min)));
    } else {
        // Between min stock and safe stock (e.g., 2x min)
        const safeStock = min * 2;
        if (qty >= safeStock) {
            pressureRatio = 0;
        } else {
            pressureRatio = 0.5 * (1 - ((qty - min) / min));
        }
    }

    // -90 to +90 degrees
    const needleAngle = -90 + (pressureRatio * 180);
    
    // Color mapping
    let statusClass = 'safe';
    if (pressureRatio > 0.8) statusClass = 'critical';
    else if (pressureRatio > 0.5) statusClass = 'warning';

    return (
        <div className={`pressure-gauge-card ${statusClass}`}>
            <div className="gauge-header">
                <span className="sku-code">{item.productCode || 'SKU'}</span>
                <span className="item-name">{item.productName}</span>
            </div>
            
            <div className="gauge-container">
                <svg viewBox="0 0 200 110" className="gauge-svg">
                    {/* Background Arc */}
                    <path
                        d="M 20 100 A 80 80 0 0 1 180 100"
                        fill="none"
                        stroke="#E2DDD5"
                        strokeWidth="20"
                        strokeLinecap="round"
                    />
                    {/* Safe Zone Arc (Green) */}
                    <path
                        d="M 20 100 A 80 80 0 0 1 100 20"
                        fill="none"
                        stroke="#1C5C4F"
                        strokeWidth="20"
                        strokeLinecap="round"
                        strokeDasharray="125.6"
                        strokeDashoffset="0"
                    />
                    {/* Warning Zone Arc (Yellow) */}
                    <path
                        d="M 100 20 A 80 80 0 0 1 160 48"
                        fill="none"
                        stroke="#BA7517"
                        strokeWidth="20"
                        strokeLinecap="round"
                    />
                    {/* Critical Zone Arc (Red) */}
                    <path
                        d="M 160 48 A 80 80 0 0 1 180 100"
                        fill="none"
                        stroke="#C0390E"
                        strokeWidth="20"
                        strokeLinecap="round"
                    />
                    
                    {/* Needle */}
                    <g transform={`rotate(${needleAngle}, 100, 100)`}>
                        <polygon points="96,100 104,100 100,25" fill="#1C1C1A" />
                        <circle cx="100" cy="100" r="8" fill="#1C1C1A" />
                        <circle cx="100" cy="100" r="3" fill="#fff" />
                    </g>
                </svg>
            </div>
            
            <div className="gauge-stats">
                <div className="stat-col">
                    <span className="stat-label">Stock</span>
                    <span className="stat-value">{qty}</span>
                </div>
                <div className="stat-col">
                    <span className="stat-label">Min</span>
                    <span className="stat-value">{min}</span>
                </div>
            </div>
        </div>
    );
};

export default PressureGaugeCard;
