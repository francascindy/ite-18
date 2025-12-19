import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ordersAPI } from '../services/api';
import LoadingScreen from '../components/LoadingScreen';
import MessageModal from '../components/MessageModal';
import './AdminOrderHistory.css';

const OrderRow = ({ order }) => {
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

  return (
    <tr>
      <td>#{order.id}</td>
      <td>
        <div className="customer-info">
          <strong>{order.user_name || 'N/A'}</strong>
          <span className="customer-email">{order.user_email || 'N/A'}</span>
        </div>
      </td>
      <td>
        <div className="order-items">
          {order.order_items && order.order_items.map((item, idx) => (
            <div key={idx} className="order-item">
              {item.name} x{item.quantity}
            </div>
          ))}
        </div>
      </td>
      <td>${parseFloat(order.total_amount).toFixed(2)}</td>
      <td className="address-cell">{order.shipping_address || 'N/A'}</td>
      <td>
        <span className={`status-badge status-${order.status.replace(/_/g, '-')}`}>
          {statusMap[order.status] || order.status.charAt(0).toUpperCase() + order.status.slice(1).replace(/_/g, ' ')}
        </span>
      </td>
      <td>{new Date(order.created_at).toLocaleDateString()}</td>
      <td>
        {order.status === 'completed' ? (
          <span className="completed-date">
            {new Date(order.updated_at || order.created_at).toLocaleDateString()}
          </span>
        ) : (
          <span className="cancelled-date">
            {new Date(order.updated_at || order.created_at).toLocaleDateString()}
          </span>
        )}
      </td>
    </tr>
  );
};

const AdminOrderHistory = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [showMessage, setShowMessage] = useState(false);
  const [messageType, setMessageType] = useState('success');
  const [messageText, setMessageText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  useEffect(() => {
    loadOrders();
    // Refresh every 5 seconds to show newly completed/cancelled orders
    const interval = setInterval(() => {
      loadOrders();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const loadOrders = async () => {
    setInitialLoading(true);
    try {
      const data = await ordersAPI.getAll();
      // Filter only completed and cancelled orders
      const historyOrders = data.filter(order => 
        order.status === 'completed' || order.status === 'cancelled'
      );
      setOrders(historyOrders);
    } catch (error) {
      setMessageType('error');
      setMessageText('Failed to load order history: ' + error.message);
      setShowMessage(true);
    } finally {
      setInitialLoading(false);
    }
  };

  // Pagination logic
  const totalPages = Math.ceil(orders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedOrders = orders.slice(startIndex, startIndex + itemsPerPage);

  // Statistics
  const stats = {
    total: orders.length,
    completed: orders.filter(o => o.status === 'completed').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length
  };

  if (initialLoading) {
    return (
      <div className="admin-order-history">
        <LoadingScreen message="Loading order history..." />
      </div>
    );
  }

  return (
    <div className="admin-order-history">
      {isLoading && <LoadingScreen message="Processing..." />}
      <div className="container">
        <div className="page-header">
          <button className="back-btn" onClick={() => navigate('/admin/dashboard')}>
            ← Back to Dashboard
          </button>
          <div className="header-content">
            <h1>Order History</h1>
            <p className="subtitle">Completed and cancelled orders</p>
          </div>
        </div>

        <div className="stats-bar">
          <div className="stat-item">
            <span className="stat-label">Total Orders</span>
            <span className="stat-value">{stats.total}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Completed</span>
            <span className="stat-value completed-stat">{stats.completed}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Cancelled</span>
            <span className="stat-value cancelled-stat">{stats.cancelled}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Showing</span>
            <span className="stat-value">
              {orders.length > 0 ? `${startIndex + 1}-${Math.min(startIndex + itemsPerPage, orders.length)}` : '0'} of {orders.length}
            </span>
          </div>
        </div>

        <div className="orders-section">
          {orders.length === 0 ? (
            <div className="no-orders">
              <div className="no-orders-icon">📋</div>
              <h2>No Order History</h2>
              <p>Completed and cancelled orders will appear here automatically.</p>
            </div>
          ) : (
            <>
              <div className="orders-table-container">
                <table className="orders-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Shipping Address</th>
                      <th>Status</th>
                      <th>Order Date</th>
                      <th>Finalized Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedOrders.map(order => (
                      <OrderRow key={order.id} order={order} />
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="pagination-btn"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </button>
                  <div className="page-numbers">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        className={`page-number ${currentPage === page ? 'active' : ''}`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                  <button
                    className="pagination-btn"
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <MessageModal
        isOpen={showMessage}
        onClose={() => setShowMessage(false)}
        type={messageType}
        message={messageText}
      />
    </div>
  );
};

export default AdminOrderHistory;
