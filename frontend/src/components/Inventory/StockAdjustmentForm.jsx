import React, { useState, useEffect, useRef } from 'react';
import './Inventory.css';
import config from '../../config';

const StockAdjustmentForm = ({ productId, onClose, currentStock: initialCurrentStock, inventoryItem }) => {
    const [products, setProducts] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState('');
    const [adjustmentType, setAdjustmentType] = useState('add');
    const [quantity, setQuantity] = useState('');
    const [reason, setReason] = useState('');
    const [currentStock, setCurrentStock] = useState(initialCurrentStock || 0);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    // useRef hooks for form elements
    const productSelectRef = useRef(null);
    const adjustmentTypeRef = useRef(null);
    const quantityInputRef = useRef(null);
    const reasonTextareaRef = useRef(null);
    const formRef = useRef(null);

    // Auto-focus appropriate field when component mounts
    useEffect(() => {
        if (productId) {
            // If productId is provided (modal mode), focus quantity field
            if (quantityInputRef.current) {
                quantityInputRef.current.focus();
            }
        } else {
            // If no productId, focus product selection
            if (productSelectRef.current) {
                productSelectRef.current.focus();
            }
        }
    }, [productId]);

    // Clear form using useRef
    const clearForm = () => {
        if (!productId) {
            setSelectedProduct('');
        }
        setAdjustmentType('add');
        setQuantity('');
        setReason('');
        setMessage('');
        // Focus appropriate field after clear
        if (productId && quantityInputRef.current) {
            quantityInputRef.current.focus();
        } else if (!productId && productSelectRef.current) {
            productSelectRef.current.focus();
        }
    };

    // Validate form using useRef
    const validateForm = () => {
        if (!productId && !selectedProduct) {
            setMessage('Error: Please select a product');
            productSelectRef.current?.focus();
            return false;
        }
        if (!quantity || parseInt(quantity, 10) <= 0) {
            setMessage('Error: Please enter a valid quantity');
            quantityInputRef.current?.focus();
            return false;
        }
        if (!reason.trim()) {
            setMessage('Error: Please provide a reason for adjustment');
            reasonTextareaRef.current?.focus();
            return false;
        }
        return true;
    };

    console.log('StockAdjustmentForm props:', { productId, onClose, currentStock: initialCurrentStock, inventoryItem });

    // Check if user has permission to adjust stock
    const userRole = localStorage.getItem('userRole');
    const canAdjustStock = userRole && (
        userRole.toUpperCase() === 'ADMIN' || 
        userRole.toUpperCase() === 'INVENTORY_MANAGER'
    );

    console.log('StockAdjustmentForm - User role:', userRole);
    console.log('StockAdjustmentForm - User role (uppercase):', userRole ? userRole.toUpperCase() : 'null');
    console.log('StockAdjustmentForm - Can adjust stock:', canAdjustStock);

    useEffect(() => { 
        if (productId) {
            setSelectedProduct(productId.toString());
            fetchCurrentStock(productId);
            // Don't fetch products when productId is provided (modal mode)
        } else {
            fetchProducts();
        }
    }, [productId]);

    useEffect(() => { 
        if (selectedProduct) { 
            fetchCurrentStock(selectedProduct);
        } else { 
            setCurrentStock(0);
        }
    }, [selectedProduct]);

    const fetchProducts = async () => { 
        try { 
            const response = await fetch(`${config.API_BASE_URL}/products`);
            if (!response.ok) throw new Error('Failed to load products');
            const data = await response.json();
            setProducts(Array.isArray(data) ? data : []);
        } catch (error) { 
            console.error('Error fetching products:', error);
            setProducts([]);
        }
    };

    const fetchCurrentStock = async (productId) => { 
        try { 
            const response = await fetch(`${config.API_BASE_URL}/inventory/stock`);
            if (!response.ok) throw new Error('Failed to load inventory');
            const data = await response.json();
            const item = (Array.isArray(data) ? data : []).find((inv) => `${inv.productId}` === `${productId}`);
            setCurrentStock(item?.quantity ?? initialCurrentStock ?? 0);
        } catch (error) {
            console.error('Error fetching current stock:', error);
            setCurrentStock(initialCurrentStock ?? 0);
        }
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
            const adjustmentData = {
                productId: productId || selectedProduct,
                adjustmentType: adjustmentType.toUpperCase() === 'ADD' || adjustmentType === 'add' ? 'ADD' : 'SUBTRACT',
                quantity: Math.abs(parseInt(quantity, 10)),
                reason: reason,
                date: new Date().toISOString(),
                userId: localStorage.getItem('userId') || '1'
            };

            console.log('Adjustment data:', adjustmentData);
            console.log('Form state:', { productId, selectedProduct, quantity, reason, adjustmentType });
            console.log('Current user role:', localStorage.getItem('userRole'));
            console.log('Current user ID:', localStorage.getItem('userId'));

            const response = await fetch(`${config.API_BASE_URL}/inventory/adjust`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(adjustmentData)
            });

            if (response.ok) { 
                setMessage('Stock adjustment successful!');
                if (onClose) {
                    setTimeout(() => {
                        onClose();
                    }, 1500);
                } else {
                    setSelectedProduct('');
                    setQuantity('');
                    setReason('');
                    setCurrentStock(0);
                    // Focus appropriate field for next entry
                    if (productId && quantityInputRef.current) {
                        quantityInputRef.current.focus();
                    } else if (!productId && productSelectRef.current) {
                        productSelectRef.current.focus();
                    }
                }
            } else { 
                const errorData = await response.json().catch(() => ({}));
                setMessage(`Error: ${errorData.error || errorData.message || 'Failed to adjust stock'}`);
                // Focus quantity field on error for retry
                quantityInputRef.current?.focus();
            }
        } catch (error) {
            setMessage('Error: Failed to adjust stock');
            console.error('Error adjusting stock:', error);
            // Focus quantity field on error for retry
            quantityInputRef.current?.focus();
        } finally {
            setLoading(false);
        }
    };

    const calculateNewStock = () => {
        if (!quantity && quantity !== 0) return currentStock;
        const adjustment = adjustmentType === 'add' ? parseInt(quantity || 0, 10) : -parseInt(quantity || 0, 10);
        return (currentStock || 0) + (isNaN(adjustment) ? 0 : adjustment);
    };

    // Check if user has permission to adjust stock
    if (!canAdjustStock) {
        return (
            <div className="inventory-container">
                <div className="access-denied">
                    <h2>Access Denied</h2>
                    <p>You do not have permission to adjust stock levels.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="inventory-container">
            <div className="inventory-header">
                <h2>Stock Adjustment</h2>
                {onClose && (
                    <button className="close-btn" onClick={onClose}>&times;</button>
                )}
            </div>

            {message && (
                <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
                    {message}
                </div>
            )}

            <form ref={formRef} onSubmit={handleSubmit} className="adjustment-form">
                {!productId && (
                    <div className="form-group">
                        <label htmlFor="product">Select Product:</label>
                        <select
                            ref={productSelectRef}
                            value={selectedProduct}
                            onChange={(e) => {
                                setSelectedProduct(e.target.value);
                                fetchCurrentStock(e.target.value);
                            }}
                            required
                            disabled={loading}
                        >
                            <option value="">Choose a product...</option>
                            {products.map(product => (
                                <option key={product.id} value={product.id}>
                                    {(product.name || 'Product')} ({product.code || product.id})
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {productId && (
                    <div className="form-group">
                        <label>Product:</label>
                        <div className="form-control-static">
                            <strong>{inventoryItem?.productName || inventoryItem?.product?.name || 'Selected Product'}</strong>
                        </div>
                    </div>
                )}

                {(selectedProduct || productId) && (
                    <div className="current-stock-info">
                        <p><strong>Current Stock:</strong> {currentStock} units</p>
                    </div>
                )}

                <div className="form-group">
                    <label htmlFor="adjustmentType">Adjustment Type:</label>
                    <select
                        ref={adjustmentTypeRef}
                        id="adjustmentType"
                        value={adjustmentType}
                        onChange={(e) => setAdjustmentType(e.target.value)}
                        required
                        className="form-control"
                    >
                        <option value="add">Add Stock</option>
                        <option value="subtract">Subtract Stock</option>
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="quantity">Quantity:</label>
                    <input
                        ref={quantityInputRef}
                        type="number"
                        id="quantity"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        min="1"
                        required
                        className="form-control"
                        placeholder="Enter quantity"
                    />
                </div>

                {quantity && (selectedProduct || productId) && (
                    <div className="new-stock-preview">
                        <p><strong>New Stock Level:</strong> {calculateNewStock()} units</p>
                    </div>
                )}

                <div className="form-group">
                    <label htmlFor="reason">Reason for Adjustment:</label>
                    <textarea
                        ref={reasonTextareaRef}
                        id="reason"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        required
                        className="form-control"
                        rows="3"
                        placeholder="Enter reason for stock adjustment..."
                    />
                </div>

                <div className="form-actions">
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-submit"
                    >
                        {loading ? 'Adjusting...' : 'Adjust Stock'}
                    </button>
                    <button
                        type="button"
                        onClick={clearForm}
                        className="btn-cancel"
                        style={{marginLeft: '8px', background: '#6c757d'}}
                    >
                        Reset
                    </button>
                </div>
            </form>
        </div>
    );
};

export default StockAdjustmentForm;
