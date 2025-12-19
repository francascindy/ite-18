import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ordersAPI } from '../services/api';
import LoadingScreen from '../components/LoadingScreen';
import MessageModal from '../components/MessageModal';
import './CustomerOrderHistory.css';

const CustomerOrderHistory = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showMessage, setShowMessage] = useState(false);
  const [messageText, setMessageText] = useState('');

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

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const data = await ordersAPI.getAll();
      // Filter completed and cancelled orders
      const completedOrders = data.filter(order => 
        order.status === 'completed' || order.status === 'cancelled'
      );
      setOrders(completedOrders);
    } catch (error) {
      setMessageText('Failed to load order history: ' + error.message);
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
    return <LoadingScreen message="Loading order history..." />;
  }

  if (orders.length === 0 && !isLoading) {
    return (
      <div className="customer-order-history">
        <div className="container">
          <button className="back-btn" onClick={() => navigate('/customer/orders')}>
            ← Back to Orders
          </button>
          <h1 className="page-title">Order History</h1>
          <div className="no-orders">
            <div className="no-orders-icon">📋</div>
            <h2>No Order History</h2>
            <p>Your completed and cancelled orders will appear here.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="customer-order-history">
      <div className="container">
        <button className="back-btn" onClick={() => navigate('/customer/orders')}>
          ← Back to Orders
        </button>
        <h1 className="page-title">Order History</h1>
        <p className="page-subtitle">Completed and cancelled orders</p>
        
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
                {order.status === 'completed' && (
                  <div className="detail-row">
                    <span className="detail-label">Completed Date:</span>
                    <span className="detail-value">
                      {new Date(order.updated_at || order.created_at).toLocaleDateString()}
                    </span>
                  </div>
                )}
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

export default CustomerOrderHistory;

