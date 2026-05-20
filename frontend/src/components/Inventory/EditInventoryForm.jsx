import React, { useState, useRef, useEffect } from 'react';
import './Inventory.css';
import config from '../../config';

const EditInventoryForm = ({ inventoryItem, onClose }) => {
    const [formData, setFormData] = useState({
        quantity: inventoryItem.quantity || 0,
        minStockLevel: inventoryItem.minStockLevel || 0,
        maxStockLevel: inventoryItem.maxStockLevel || ''
    });

    // Ensure numeric values are properly set
    useEffect(() => { 
        setFormData({
            quantity: inventoryItem.quantity || 0,
            minStockLevel: inventoryItem.minStockLevel || 0,
            maxStockLevel: inventoryItem.maxStockLevel || ''
        });
    }, [inventoryItem]);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    // useRef hooks for form elements
    const formRef = useRef(null);
    const quantityInputRef = useRef(null);
    const minStockInputRef = useRef(null);
    const maxStockInputRef = useRef(null);

    // Auto-focus quantity field when component mounts
    useEffect(() => {
        if (quantityInputRef.current) {
            quantityInputRef.current.focus();
        }
    }, []);

    // Clear form using useRef
    const clearForm = () => {
        setFormData({
            quantity: inventoryItem.quantity || 0,
            minStockLevel: inventoryItem.minStockLevel || 0,
            maxStockLevel: inventoryItem.maxStockLevel || ''
        });
        setMessage('');
        if (quantityInputRef.current) {
            quantityInputRef.current.focus();
        }
    };

    // Validate form using useRef
    const validateForm = () => {
        if (!formData.quantity || parseInt(formData.quantity, 10) < 0) {
            setMessage("Error: Valid quantity is required");
            quantityInputRef.current?.focus();
            return false;
        }
        if (!formData.minStockLevel || parseInt(formData.minStockLevel, 10) < 0) {
            setMessage("Error: Valid minimum stock level is required");
            minStockInputRef.current?.focus();
            return false;
        }
        return true;
    };

    // Check if user has permission to edit inventory
    const userRole = localStorage.getItem('userRole');
    if (userRole !== 'ADMIN') { 
        return (
            <div className="edit-inventory-form">
                <div className="access-denied">
                    <h3>Access Denied</h3>
                    <p>Only administrators can edit inventory details.</p>
                </div>
            </div>
        );
    }

    const handleChange = (e) => { 
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => { 
        e.preventDefault();
        setLoading(true);
        setMessage('');

        // Use useRef for validation
        if (!validateForm()) {
            setLoading(false);
            return;
        }

        try { 
            const updateData = {
                inventoryId: inventoryItem.id,
                quantity: parseInt(formData.quantity, 10),
                userId: localStorage.getItem('userId') || '1'
            };

            // Only add minStockLevel if it has a valid value
            if (formData.minStockLevel && formData.minStockLevel !== '' && parseInt(formData.minStockLevel, 10) > 0) { 
                updateData.minStockLevel = parseInt(formData.minStockLevel, 10);
            }

            // Only add maxStockLevel if it has a valid value
            if (formData.maxStockLevel && formData.maxStockLevel !== '' && parseInt(formData.maxStockLevel, 10) > 0) { 
                updateData.maxStockLevel = parseInt(formData.maxStockLevel, 10);
            }

            console.log('Update Data:', updateData);
            console.log('Inventory Item:', inventoryItem);
            console.log('Form Data:', formData);
            console.log('User ID:', localStorage.getItem('userId'));
            console.log('User Role:', localStorage.getItem('userRole'));

            // Use the direct update endpoint
            const response = await fetch(`${config.API_BASE_URL}/inventory/update`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(updateData)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || 'Failed to update inventory');
            }

            setMessage('Inventory updated successfully!');
            setTimeout(() => {
                onClose();
            }, 1500);

        } catch (error) {
            setMessage(`Error: ${error.message}`);
            // Focus quantity field on error for retry
            quantityInputRef.current?.focus();
            console.error('Error updating inventory:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="edit-inventory-form">
            {message && (
                <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
                    {message}
                </div>
            )}

            <form ref={formRef} onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="quantity">Current Stock:</label>
                    <input
                        ref={quantityInputRef}
                        type="number"
                        id="quantity"
                        name="quantity"
                        value={formData.quantity}
                        onChange={handleChange}
                        min="0"
                        required
                        className="form-control"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="minStockLevel">Minimum Stock Level:</label>
                    <input
                        ref={minStockInputRef}
                        type="number"
                        id="minStockLevel"
                        name="minStockLevel"
                        value={formData.minStockLevel}
                        onChange={handleChange}
                        min="0"
                        required
                        className="form-control"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="maxStockLevel">Maximum Stock Level (Optional):</label>
                    <input
                        ref={maxStockInputRef}
                        type="number"
                        id="maxStockLevel"
                        name="maxStockLevel"
                        value={formData.maxStockLevel}
                        onChange={handleChange}
                        min="0"
                        className="form-control"
                        placeholder="Leave empty for no limit"
                    />
                </div>

                <div className="form-actions">
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-submit"
                    >
                        {loading ? 'Updating...' : 'Update Inventory'}
                    </button>
                    <button
                        type="button"
                        onClick={clearForm}
                        className="btn-cancel"
                        style={{marginLeft: '8px', background: '#6c757d'}}
                    >
                        Reset
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="btn-cancel"
                        style={{marginLeft: '8px'}}
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditInventoryForm;
