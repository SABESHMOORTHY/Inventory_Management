import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Orders.css';
import config from '../../config';

const CreateOrderForm = () => {
    const [orderType, setOrderType] = useState('SALES');
    const [formData, setFormData] = useState({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        supplierName: '',
        billingAddress: '',
        shippingAddress: '',
        notes: '',
        specialInstructions: '',
        expectedDeliveryDate: '',
        currency: 'USD',
        taxAmount: 0,
        discountAmount: 0
    });

    const [orderItems, setOrderItems] = useState([
        { productId: '', productName: '', quantity: 1, price: 0, description: '' }
    ]);

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successCreated, setSuccessCreated] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await fetch(`${config.API_BASE_URL}/products`);
            if (response.ok) {
                const data = await response.json();
                setProducts(data);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleOrderItemChange = (index, field, value) => {
        const newOrderItems = [...orderItems];

        // Handle numeric fields properly
        if (field === 'quantity' || field === 'price') {
            const numValue = parseFloat(value);
            newOrderItems[index][field] = isNaN(numValue) ? 0 : numValue;
        } else {
            newOrderItems[index][field] = value;
        }

        // Auto-populate product name when product is selected
        if (field === 'productId') {
            const product = products.find(p => p.id == value);
            if (product) {
                newOrderItems[index].productName = product.name;
                newOrderItems[index].price = parseFloat(product.price) || 0;
            }
        }

        setOrderItems(newOrderItems);
    };

    const addOrderItem = () => {
        setOrderItems([...orderItems, { productId: '', productName: '', quantity: 1, price: 0, description: '' }]);
    };

    const removeOrderItem = (index) => {
        if (orderItems.length > 1) {
            setOrderItems(orderItems.filter((_, i) => i !== index));
        }
    };

    const calculateSubtotal = () => {
        return orderItems.reduce((sum, item) => sum + ((parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0)), 0);
    };

    const calculateTotal = () => {
        const subtotal = calculateSubtotal();
        const tax = parseFloat(formData.taxAmount) || 0;
        const discount = parseFloat(formData.discountAmount) || 0;
        return subtotal + tax - discount;
    };

    const validateForm = () => {
        if (orderType === 'SALES' && !formData.customerName) {
            setError('Customer name is required for sales orders');
            return false;
        }

        if (orderType === 'PURCHASE' && !formData.supplierName) {
            setError('Supplier name is required for purchase orders');
            return false;
        }

        if (orderItems.some(item => !item.productId || !item.quantity || parseFloat(item.quantity) <= 0 || !item.price || parseFloat(item.price) <= 0)) {
            setError('Please fill in all product details with valid quantities and prices');
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);
        setError('');

        try {
            const orderData = {
                ...formData,
                orderType: orderType,
                totalAmount: calculateTotal(),
                orderItems: orderItems.map(item => ({
                    productId: parseInt(item.productId),
                    quantity: parseInt(item.quantity),
                    price: parseFloat(item.price),
                    description: item.description
                }))
            };

            const endpoint = orderType === 'SALES' ? '/sales' : '/purchase';
            const response = await fetch(`${config.API_BASE_URL}/orders${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData)
            });

            if (response.ok) {
                await response.json();
                setSuccessCreated(true);
            } else {
                const errorData = await response.json();
                setError(errorData.error || 'Failed to create order');
            }
        } catch (error) {
            setError('An error occurred while creating the order');
            console.error('Error creating order:', error);
        } finally {
            setLoading(false);
        }
    };

    if (successCreated) {
        return (
            <div className="create-order-form" style={{ textAlign: 'center' }}>
                <h2>Order created successfully</h2>
                <p>You can return to the orders list or create another order.</p>
                <div className="form-actions" style={{ justifyContent: 'center' }}>
                    <Link to="/orders" className="btn-submit" style={{ textDecoration: 'none' }}>Go to Orders</Link>
                    <Link to="/orders/create" className="btn-add" style={{ textDecoration: 'none' }}>Create Another</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="create-order-form">
            <h2>Create {orderType === 'SALES' ? 'Sales' : 'Purchase'} Order</h2>

            {error && (
                <div style={{ color: 'red', marginBottom: '20px', textAlign: 'center' }}>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                {/* Order Type Selection */}
                <div className="form-section">
                    <h3>Order Type</h3>
                    <div className="form-group">
                        <label>
                            <input
                                type="radio"
                                name="orderType"
                                value="SALES"
                                checked={orderType === 'SALES'}
                                onChange={(e) => setOrderType(e.target.value)}
                            />
                            {' '}Sales Order
                        </label>
                        <label>
                            <input
                                type="radio"
                                name="orderType"
                                value="PURCHASE"
                                checked={orderType === 'PURCHASE'}
                                onChange={(e) => setOrderType(e.target.value)}
                            />
                            {' '}Purchase Order
                        </label>
                    </div>
                </div>

                {/* Customer/Supplier Information */}
                <div className="form-section">
                    <h3>{orderType === 'SALES' ? 'Customer' : 'Supplier'} Information</h3>

                    {orderType === 'SALES' ? (
                        <>
                            <div className="form-group">
                                <label>Customer Name *</label>
                                <input
                                    type="text"
                                    name="customerName"
                                    value={formData.customerName}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Customer Email</label>
                                <input
                                    type="email"
                                    name="customerEmail"
                                    value={formData.customerEmail}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Customer Phone</label>
                                <input
                                    type="tel"
                                    name="customerPhone"
                                    value={formData.customerPhone}
                                    onChange={handleInputChange}
                                />
                            </div>
                        </>
                    ) : (
                        <div className="form-group">
                            <label>Supplier Name *</label>
                            <input
                                type="text"
                                name="supplierName"
                                value={formData.supplierName}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                    )}
                </div>

                {/* Address Information */}
                <div className="form-section">
                    <h3>Address Information</h3>
                    <div className="form-group">
                        <label>Billing Address</label>
                        <textarea
                            name="billingAddress"
                            value={formData.billingAddress}
                            onChange={handleInputChange}
                            rows="3"
                        />
                    </div>
                    <div className="form-group">
                        <label>Shipping Address</label>
                        <textarea
                            name="shippingAddress"
                            value={formData.shippingAddress}
                            onChange={handleInputChange}
                            rows="3"
                        />
                    </div>
                </div>

                {/* Order Items */}
                <div className="form-section">
                    <h3>Order Items</h3>
                    {orderItems.map((item, index) => (
                        <div key={index} className="order-item">
                            <div className="form-group">
                                <label>Product *</label>
                                <select
                                    value={item.productId}
                                    onChange={(e) => handleOrderItemChange(index, 'productId', e.target.value)}
                                    required
                                >
                                    <option value="">Select Product</option>
                                    {products.map(product => (
                                        <option key={product.id} value={product.id}>
                                            {product.name} - ${product.price}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Quantity *</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={item.quantity}
                                    onChange={(e) => handleOrderItemChange(index, 'quantity', e.target.value)}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Price *</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={item.price}
                                    onChange={(e) => handleOrderItemChange(index, 'price', e.target.value)}
                                    required
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => removeOrderItem(index)}
                                disabled={orderItems.length === 1}
                                className="btn-remove"
                            >
                                Remove
                            </button>
                        </div>
                    ))}

                    <button type="button" onClick={addOrderItem} className="btn-add">
                        + Add Product
                    </button>
                </div>

                {/* Cart Summary */}
                <div className="form-section">
                    <h3>Cart Summary</h3>
                    <div className="cart-summary">
                        <table className="cart-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Quantity</th>
                                    <th>Price</th>
                                    <th>Total</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orderItems.filter(item => item.productId && parseFloat(item.quantity) > 0 && parseFloat(item.price) > 0).map((item, index) => (
                                    <tr key={index}>
                                        <td>{item.productName || 'Product'}</td>
                                        <td>{item.quantity}</td>
                                        <td>${(parseFloat(item.price) || 0).toFixed(2)}</td>
                                        <td>${((parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0)).toFixed(2)}</td>
                                        <td>
                                            <button
                                                type="button"
                                                onClick={() => removeOrderItem(index)}
                                                className="btn-remove-small"
                                            >
                                                Remove
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {orderItems.filter(item => item.productId && parseFloat(item.quantity) > 0 && parseFloat(item.price) > 0).length === 0 && (
                            <p className="cart-empty-msg">
                                No items in cart. Add products above.
                            </p>
                        )}
                    </div>
                </div>

                {/* Financial Information */}
                <div className="form-section">
                    <h3>Financial Information</h3>
                    <div className="form-group">
                        <label>Currency</label>
                        <select
                            name="currency"
                            value={formData.currency}
                            onChange={handleInputChange}
                        >
                            <option value="USD">USD</option>
                            <option value="EUR">EUR</option>
                            <option value="GBP">GBP</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Tax Amount</label>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            name="taxAmount"
                            value={formData.taxAmount}
                            onChange={handleInputChange}
                        />
                    </div>
                    <div className="form-group">
                        <label>Discount Amount</label>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            name="discountAmount"
                            value={formData.discountAmount}
                            onChange={handleInputChange}
                        />
                    </div>

                    <div className="order-totals">
                        <div className="totals-row"><span>Subtotal:</span><span>${calculateSubtotal().toFixed(2)}</span></div>
                        <div className="totals-row"><span>Tax:</span><span>${(parseFloat(formData.taxAmount) || 0).toFixed(2)}</span></div>
                        <div className="totals-row"><span>Discount:</span><span>-${(parseFloat(formData.discountAmount) || 0).toFixed(2)}</span></div>
                        <div className="totals-row total-final"><span>Total:</span><span>${calculateTotal().toFixed(2)}</span></div>
                    </div>
                </div>

                {/* Additional Information */}
                <div className="form-section">
                    <h3>Additional Information</h3>
                    <div className="form-group">
                        <label>Expected Delivery Date</label>
                        <input
                            type="date"
                            name="expectedDeliveryDate"
                            value={formData.expectedDeliveryDate}
                            onChange={handleInputChange}
                        />
                    </div>
                    <div className="form-group">
                        <label>Notes</label>
                        <textarea
                            name="notes"
                            value={formData.notes}
                            onChange={handleInputChange}
                            rows="3"
                            placeholder="Any additional notes about this order..."
                        />
                    </div>
                    <div className="form-group">
                        <label>Special Instructions</label>
                        <textarea
                            name="specialInstructions"
                            value={formData.specialInstructions}
                            onChange={handleInputChange}
                            rows="3"
                            placeholder="Special handling or delivery instructions..."
                        />
                    </div>
                </div>

                {/* Form Actions */}
                <div className="form-actions">
                    <Link
                        to="/orders"
                        className="btn-cancel"
                        style={{ textDecoration: 'none', textAlign: 'center' }}
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-submit"
                    >
                        {loading ? 'Creating...' : `Create ${orderType === 'SALES' ? 'Sales' : 'Purchase'} Order`}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateOrderForm;
