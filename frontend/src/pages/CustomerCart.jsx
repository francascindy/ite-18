import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import CheckoutModal from '../components/CheckoutModal';
import ConfirmModal from '../components/ConfirmModal';
import LoadingScreen from '../components/LoadingScreen';
import './Cart.css';

const CustomerCart = () => {
  const { cartItems, removeFromCart, updateQuantity, getTotalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showItemCheckoutModal, setShowItemCheckoutModal] = useState(false);
  const [itemToCheckout, setItemToCheckout] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <h1 className="page-title">Shopping Cart</h1>
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Start shopping to add items to your cart</p>
            <Link to="/customer/products" className="shop-btn">
              Browse Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate('/customer/products')}>
          ← Back to Products
        </button>
        <h1 className="page-title">Shopping Cart</h1>
        
        <div className="cart-content">
          <div className="cart-items">
            {cartItems.map(item => (
              <div key={item.id} className="cart-item">
                <div className="cart-item-image-placeholder">
                  <span className="cart-item-icon">📦</span>
                </div>
                <div className="cart-item-info">
                  <h3>{item.name}</h3>
                  <p className="cart-item-category">{item.category}</p>
                  <p className="cart-item-price">${parseFloat(item.price).toFixed(2)}</p>
                </div>
                <div className="cart-item-controls">
                  <div className="quantity-control">
                    <button
                      className="qty-btn"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      −
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      className="qty-btn"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <p className="cart-item-total">
                    ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                  </p>
                  <div className="cart-item-actions">
                    <button
                      className="checkout-item-btn"
                      onClick={() => {
                        setItemToCheckout(item);
                        setShowItemCheckoutModal(true);
                      }}
                      aria-label={`Checkout ${item.name}`}
                    >
                      Checkout
                    </button>
                    <button
                      className="remove-btn"
                      onClick={() => {
                        setItemToDelete(item);
                        setShowDeleteModal(true);
                      }}
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>${getTotalPrice().toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping:</span>
              <span>Free</span>
            </div>
            <div className="summary-row total">
              <span>Total:</span>
              <span>${getTotalPrice().toFixed(2)}</span>
            </div>
            <button
              className="checkout-btn"
              onClick={() => setShowCheckoutModal(true)}
            >
              Proceed to Checkout
            </button>
            <button
              className="clear-cart-btn"
              onClick={clearCart}
            >
              Clear Cart
            </button>
            <Link to="/customer/products" className="continue-shopping">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>

      <CheckoutModal
        isOpen={showCheckoutModal}
        onClose={() => setShowCheckoutModal(false)}
        onSuccess={() => {
          // Don't redirect - stay on cart page
          setIsLoading(false);
        }}
      />

      <CheckoutModal
        isOpen={showItemCheckoutModal}
        onClose={() => {
          setShowItemCheckoutModal(false);
          setItemToCheckout(null);
        }}
        itemsToCheckout={itemToCheckout ? [itemToCheckout] : null}
        onSuccess={() => {
          // Don't redirect - stay on cart page
          setIsLoading(false);
          setItemToCheckout(null);
        }}
      />

      {isLoading && <LoadingScreen message="Redirecting to orders..." />}

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setItemToDelete(null);
        }}
        onConfirm={() => {
          if (itemToDelete) {
            removeFromCart(itemToDelete.id);
          }
        }}
        title="Remove Item"
        message={`Are you sure you want to delete "${itemToDelete?.name}" from your cart?`}
        confirmText="Yes"
        cancelText="No"
      />
    </div>
  );
};

export default CustomerCart;

