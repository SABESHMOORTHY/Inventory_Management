import React from 'react';
import { FaCheckCircle } from 'react-icons/fa'; // Example using Font Awesome checkmark

const SuccessMessage = () => {
    return (
        <div style={{ display: 'flex', alignItems: 'center', color: 'green' }}>
            <FaCheckCircle size={24} style={{ marginRight: '8px' }} />
            <span>Operation successful!</span>
        </div>
    );
};

export default SuccessMessage;
