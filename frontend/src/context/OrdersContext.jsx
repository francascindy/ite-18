import { createContext, useContext, useState, useEffect } from 'react';

const OrdersContext = createContext();

export const useOrders = () => {
  const context = useContext(OrdersContext);
  if (!context) {
    throw new Error('useOrders must be used within OrdersProvider');
  }
  return context;
};

// Order status progression (forward-only)
const statusOrder = ['pending', 'shipped', 'arrive_at_hub', 'out_for_delivery', 'delivered', 'cancelled'];

export const OrdersProvider = ({ children }) => {
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('orders');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('orders', JSON.stringify(orders));
  }, [orders]);

  const createOrder = (orderData) => {
    const newOrder = {
      id: Date.now(),
      ...orderData,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setOrders(prev => [...prev, newOrder]);
    return newOrder;
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(prev => prev.map(order => {
      if (order.id === orderId) {
        const currentStatusIndex = statusOrder.indexOf(order.status);
        const newStatusIndex = statusOrder.indexOf(newStatus);
        
        // Forward-only validation
        if (newStatusIndex < currentStatusIndex && newStatus !== 'cancelled') {
          throw new Error('Cannot update order status backward');
        }
        
        return {
          ...order,
          status: newStatus,
          updatedAt: new Date().toISOString(),
        };
      }
      return order;
    }));
  };

  const getOrdersByUser = (userId) => {
    return orders.filter(order => order.userId === userId);
  };

  const getActiveOrders = (userId) => {
    return orders.filter(order => 
      order.userId === userId && 
      order.status !== 'delivered' && 
      order.status !== 'cancelled'
    );
  };

  const getCompletedOrders = (userId) => {
    return orders.filter(order => 
      order.userId === userId && 
      (order.status === 'delivered' || order.status === 'cancelled')
    );
  };

  const getAllOrders = () => {
    return orders;
  };

  const canUpdateToStatus = (currentStatus, newStatus) => {
    if (newStatus === 'cancelled') return true; // Can cancel from any status
    const currentIndex = statusOrder.indexOf(currentStatus);
    const newIndex = statusOrder.indexOf(newStatus);
    return newIndex > currentIndex; // Can only move forward
  };

  return (
    <OrdersContext.Provider
      value={{
        orders,
        createOrder,
        updateOrderStatus,
        getOrdersByUser,
        getActiveOrders,
        getCompletedOrders,
        getAllOrders,
        canUpdateToStatus,
        statusOrder,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
};
