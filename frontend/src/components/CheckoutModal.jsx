import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ordersAPI } from '../services/api';
import LoadingScreen from './LoadingScreen';
import MessageModal from './MessageModal';
import './CheckoutModal.css';

const CheckoutModal = ({ isOpen, onClose, onSuccess, itemsToCheckout = null }) => {
  const { cartItems, getTotalPrice, clearCart, removeFromCart } = useCart();
  const { user } = useAuth();
  
  // Use specific items if provided, otherwise use all cart items
  const checkoutItems = itemsToCheckout || cartItems;
  
  // Calculate total for checkout items
  const getCheckoutTotal = () => {
    return checkoutItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    zipCode: '',
    paymentMethod: 'credit'
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [messageType, setMessageType] = useState('success');
  const [messageText, setMessageText] = useState('');
  const [messageTitle, setMessageTitle] = useState('');

  useEffect(() => {
    if (isOpen && user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || ''
      }));
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.zipCode.trim()) newErrors.zipCode = 'Zip code is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    
    try {
      // Prepare order items for API
      const items = checkoutItems.map(item => ({
        product_id: item.id,
        quantity: item.quantity
      }));

      const shippingAddress = `${formData.address}, ${formData.city}, ${formData.zipCode}`;

      // Create order via API
      await ordersAPI.create({
        items,
        shipping_address: shippingAddress
      });

      // If checking out specific items, remove only those items from cart
      // Otherwise, clear entire cart
      if (itemsToCheckout) {
        checkoutItems.forEach(item => {
          removeFromCart(item.id);
        });
      } else {
        clearCart();
      }
      
      setMessageType('success');
      setMessageText('Order placed successfully! Your order has been confirmed and will be processed soon.');
      setShowMessage(true);
      
      setIsSubmitting(false);
      // Don't call onSuccess() or onClose() - let user stay on page and see the success message
      // Auto-close modal after showing success message for 4 seconds
      setTimeout(() => {
        onClose();
      }, 4000);
    } catch (error) {
      setMessageType('error');
      setMessageText('Failed to place order: ' + error.message);
      setShowMessage(true);
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {isSubmitting && <LoadingScreen message="Placing your order..." />}
      <div className="modal-overlay" onClick={onClose}>
        <div className="checkout-modal" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2>Checkout</h2>
            <button className="close-btn" onClick={onClose} aria-label="Close">
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="checkout-form">
            <div className="form-section">
              <h3>Shipping Information</h3>
              
              <div className="form-group">
                <label htmlFor="modal-name">Full Name *</label>
                <input
                  type="text"
                  id="modal-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={errors.name ? 'error' : ''}
                  placeholder="John Doe"
                  disabled={isSubmitting}
                />
                {errors.name && <span className="error-message">{errors.name}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="modal-email">Email *</label>
                  <input
                    type="email"
                    id="modal-email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={errors.email ? 'error' : ''}
                    placeholder="john@example.com"
                    disabled={isSubmitting}
                  />
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="modal-phone">Phone *</label>
                  <input
                    type="tel"
                    id="modal-phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={errors.phone ? 'error' : ''}
                    placeholder="+1 234 567 8900"
                    disabled={isSubmitting}
                  />
                  {errors.phone && <span className="error-message">{errors.phone}</span>}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="modal-address">Address *</label>
                <input
                  type="text"
                  id="modal-address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className={errors.address ? 'error' : ''}
                  placeholder="123 Main Street"
                  disabled={isSubmitting}
                />
                {errors.address && <span className="error-message">{errors.address}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="modal-city">City *</label>
                  <input
                    type="text"
                    id="modal-city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className={errors.city ? 'error' : ''}
                    placeholder="New York"
                    disabled={isSubmitting}
                  />
                  {errors.city && <span className="error-message">{errors.city}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="modal-zipCode">Zip Code *</label>
                  <input
                    type="text"
                    id="modal-zipCode"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleChange}
                    className={errors.zipCode ? 'error' : ''}
                    placeholder="10001"
                    disabled={isSubmitting}
                  />
                  {errors.zipCode && <span className="error-message">{errors.zipCode}</span>}
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Payment Method</h3>
              <div className="payment-methods">
                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="credit"
                    checked={formData.paymentMethod === 'credit'}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                  <span>Credit Card</span>
                </label>
                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="paypal"
                    checked={formData.paymentMethod === 'paypal'}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                  <span>PayPal</span>
                </label>
                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                    checked={formData.paymentMethod === 'cash'}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                  <span>Cash on Delivery</span>
                </label>
              </div>
            </div>

            <div className="order-summary-section">
              <h3>Order Summary</h3>
              <div className="summary-items">
                {checkoutItems.map(item => (
                  <div key={item.id} className="summary-item">
                    <span>{item.name} x{item.quantity}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="summary-total">
                <span>Total:</span>
                <strong>${getCheckoutTotal().toFixed(2)}</strong>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                onClick={onClose}
                className="cancel-btn"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Processing...' : `Place Order - $${getCheckoutTotal().toFixed(2)}`}
              </button>
            </div>
          </form>
        </div>
      </div>

      <MessageModal
        isOpen={showMessage}
        onClose={() => setShowMessage(false)}
        type={messageType}
        title={messageTitle || (messageType === 'success' ? 'Order Placed Successfully!' : 'Error')}
        message={messageText}
      />
    </>
  );
};

export default CheckoutModal;

