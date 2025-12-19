import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ordersAPI } from '../services/api';
import LoadingScreen from '../components/LoadingScreen';
import MessageModal from '../components/MessageModal';
import ConfirmModal from '../components/ConfirmModal';
import './AdminOrders.css';

const OrderRow = ({ order, onStatusUpdate, onDelete }) => {
  const [selectedStatus, setSelectedStatus] = useState(order.status);
  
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
  
  // Status workflow - forward only progression
  const statusWorkflow = [
    'pending',
    'shipped',
    'in_transit',
    'on_the_way_to_delivery_hub',
    'arrive_at_delivery_hub',
    'out_for_delivery',
    'completed'
  ];
  
  // Available status options based on current status (forward only)
  const getStatusOptions = (currentStatus) => {
    // Can't update completed or cancelled orders
    if (currentStatus === 'completed' || currentStatus === 'cancelled') {
      return [];
    }
    
    const currentIndex = statusWorkflow.indexOf(currentStatus);
    
    // Can only move forward in workflow - show all forward statuses
    const availableStatuses = [];
    
    if (currentIndex >= 0) {
      // Add all statuses forward from current position
      for (let i = currentIndex + 1; i < statusWorkflow.length; i++) {
        availableStatuses.push(statusWorkflow[i]);
      }
    } else {
      // If current status is not in workflow (shouldn't happen), allow all workflow statuses
      availableStatuses.push(...statusWorkflow);
    }
    
    // Can always cancel (unless already completed or cancelled)
    if (currentStatus !== 'completed' && currentStatus !== 'cancelled') {
      availableStatuses.push('cancelled');
    }
    
    return availableStatuses;
  };
  
  const statusOptions = getStatusOptions(order.status);

  useEffect(() => {
    setSelectedStatus(order.status);
  }, [order.status]);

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
      <td>
        <div className="status-update">
          {order.status === 'completed' || order.status === 'cancelled' ? (
            <span className="status-locked">
              {order.status === 'completed' ? '✅ Order Completed' : '🚫 Order Cancelled'}
            </span>
          ) : (
            <>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="status-select"
              >
                <option value={order.status}>
                  Current: {statusMap[order.status] || order.status.charAt(0).toUpperCase() + order.status.slice(1).replace(/_/g, ' ')}
                </option>
                {statusOptions.length > 0 ? (
                  statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {statusMap[status] || status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ')}
                    </option>
                  ))
                ) : (
                  <option disabled>No status changes available</option>
                )}
              </select>
              <button
                className="update-btn"
                onClick={() => onStatusUpdate(order.id, selectedStatus, order.status)}
                disabled={selectedStatus === order.status || statusOptions.length === 0}
              >
                Update
              </button>
            </>
          )}
        </div>
      </td>
      <td>
        <button
          className="delete-order-btn"
          onClick={() => onDelete(order)}
        >
          🗑️ Delete
        </button>
      </td>
      <td>{new Date(order.created_at).toLocaleDateString()}</td>
    </tr>
  );
};

const AdminOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [showMessage, setShowMessage] = useState(false);
  const [messageType, setMessageType] = useState('success');
  const [messageText, setMessageText] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setInitialLoading(true);
    try {
      const data = await ordersAPI.getAll();
      // Filter out completed and cancelled orders (they should be in history)
      const activeOrders = data.filter(order => 
        order.status !== 'completed' && order.status !== 'cancelled'
      );
      setOrders(activeOrders);
    } catch (error) {
      setMessageType('error');
      setMessageText('Failed to load orders: ' + error.message);
      setShowMessage(true);
    } finally {
      setInitialLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus, currentStatus) => {
    if (newStatus === currentStatus) return;

    setIsLoading(true);
    
    try {
      await ordersAPI.updateStatus(orderId, newStatus);
      setMessageType('success');
      setMessageText('Order status updated successfully!');
      setShowMessage(true);
      await loadOrders();
    } catch (error) {
      setMessageType('error');
      setMessageText('Failed to update order status: ' + error.message);
      setShowMessage(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteClick = (order) => {
    setOrderToDelete(order);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (orderToDelete) {
      setIsLoading(true);
      try {
        await ordersAPI.delete(orderToDelete.id);
        setMessageType('success');
        setMessageText('Order deleted successfully!');
        setShowMessage(true);
        await loadOrders();
      } catch (error) {
        setMessageType('error');
        setMessageText('Failed to delete order: ' + error.message);
        setShowMessage(true);
      } finally {
        setIsLoading(false);
        setOrderToDelete(null);
      }
    }
  };

  if (initialLoading) {
    return <LoadingScreen message="Loading orders..." />;
  }

  return (
    <div className="admin-orders">
      {isLoading && <LoadingScreen message="Processing..." />}
      <div className="container">
        <button className="back-btn" onClick={() => navigate('/admin/dashboard')}>
          ← Back to Dashboard
        </button>
        <div className="page-header">
          <h1 className="page-title">Order Management</h1>
          <p className="page-subtitle">Active orders only (completed and cancelled orders are in Order History)</p>
        </div>

        {orders.length === 0 ? (
          <div className="no-orders">
            <p>No active orders found. Orders will appear here when customers place them.</p>
          </div>
        ) : (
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
                  <th>Update Status</th>
                  <th>Actions</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <OrderRow
                    key={order.id}
                    order={order}
                    onStatusUpdate={handleStatusUpdate}
                    onDelete={handleDeleteClick}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setOrderToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Order"
        message={`Are you sure you want to delete Order #${orderToDelete?.id}? This action cannot be undone.`}
        confirmText="Yes, Delete"
        cancelText="Cancel"
      />

      <MessageModal
        isOpen={showMessage}
        onClose={() => setShowMessage(false)}
        type={messageType}
        message={messageText}
      />
    </div>
  );
};

export default AdminOrders;
