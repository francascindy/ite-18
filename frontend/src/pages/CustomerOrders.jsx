import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ordersAPI } from '../services/api';
import LoadingScreen from '../components/LoadingScreen';
import MessageModal from '../components/MessageModal';
import './CustomerOrders.css';

const CustomerOrders = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showMessage, setShowMessage] = useState(false);
  const [messageText, setMessageText] = useState('');

  useEffect(() => {
    loadOrders();
  }, []);

  // Map database statuses to display-friendly options
  const statusMap = {
    'pending': 'Pending',
    'shipped': 'Shipped',
    'in_transit': 'In Transit',
    'on_the_way_to_delivery_hub': 'On the Way to Delivery Hub',
    'arrive_at_delivery_hub': 'Arrive at Delivery Hub',
    'out_for_delivery': 'Out for Delivery',
    'completed': 'Completed',
    'cancelled': 'Cancelled'
  };

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const data = await ordersAPI.getAll();
      // Filter active orders (not completed or cancelled)
      const activeOrders = data.filter(order => 
        order.status !== 'completed' && order.status !== 'cancelled'
      );
      setOrders(activeOrders);
    } catch (error) {
      setMessageText('Failed to load orders: ' + error.message);
      setShowMessage(true);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    // Replace underscores with hyphens for CSS class names
    return `status-badge status-${status.replace(/_/g, '-')}`;
  };

  const getStatusDisplay = (status) => {
    return statusMap[status] || status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ');
  };

  if (isLoading) {
    return <LoadingScreen message="Loading your orders..." />;
  }

    if (orders.length === 0 && !isLoading) {
    return (
      <div className="customer-orders">
        <div className="container">
          <button className="back-btn" onClick={() => navigate('/customer/dashboard')}>
            ← Back to Dashboard
          </button>
          <h1 className="page-title">My Orders</h1>
          <div className="no-orders">
            <div className="no-orders-icon">📦</div>
            <h2>No Active Orders</h2>
            <p>You don't have any active orders at the moment.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="customer-orders">
      <div className="container">
        <button className="back-btn" onClick={() => navigate('/customer/dashboard')}>
          ← Back to Dashboard
        </button>
        <h1 className="page-title">My Orders</h1>
        
        <div className="orders-grid">
          {orders.map(order => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div className="order-id">Order #{order.id}</div>
                <span className={getStatusBadgeClass(order.status)}>
                  {getStatusDisplay(order.status)}
                </span>
              </div>

              <div className="order-items-list">
                <h3>Items:</h3>
                {order.order_items && order.order_items.map((item, idx) => (
                  <div key={idx} className="order-item-row">
                    <span className="item-name">{item.name}</span>
                    <span className="item-quantity">x{item.quantity}</span>
                    <span className="item-price">${parseFloat(item.price).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="order-details">
                <div className="detail-row">
                  <span className="detail-label">Shipping Address:</span>
                  <span className="detail-value">{order.shipping_address || 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Order Date:</span>
                  <span className="detail-value">
                    {new Date(order.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="order-footer">
                <div className="order-total">
                  <span>Total:</span>
                  <strong>${parseFloat(order.total_amount).toFixed(2)}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <MessageModal
        isOpen={showMessage}
        onClose={() => setShowMessage(false)}
        type="error"
        message={messageText}
      />
    </div>
  );
};

export default CustomerOrders;
