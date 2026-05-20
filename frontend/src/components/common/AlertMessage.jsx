import React from 'react';
import './Common.css';

const AlertMessage = ({ type = 'info', message, onClose }) => {
    const getAlertClass = () => {
        switch (type) {
            case 'success': return 'alert-success';
            case 'error': return 'alert-error';
            case 'warning': return 'alert-warning';
            case 'info': return 'alert-info';
            default: return 'alert-info';
        }
    };

    const getIcon = () => {
        switch (type) {
            case 'success': return '✓';
            case 'error': return '✕';
            case 'warning': return '⚠';
            case 'info': return 'ℹ';
            default: return 'ℹ';
        }
    };

    return (
        <div className={`alert-message ${getAlertClass()}`}>
            <span className="alert-icon">{getIcon()}</span>
            <span className="alert-text">{message}</span>
            {onClose && (
                <button className="alert-close" onClick={onClose}>
                    ×
                </button>
            )}
        </div>
    );
};

export default AlertMessage;
