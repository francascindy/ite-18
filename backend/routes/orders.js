import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all orders (Admin) or user's orders (Customer)
router.get('/', authenticateToken, async (req, res) => {
  try {
    let query = `
      SELECT o.*, u.name as user_name, u.email as user_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (req.user.role !== 'admin') {
      query += ' AND o.user_id = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY o.created_at DESC';

    const [orders] = await pool.execute(query, params);

    // Get order items for each order
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const [items] = await pool.execute(
          `SELECT oi.*, p.name, p.category 
           FROM order_items oi 
           JOIN products p ON oi.product_id = p.id 
           WHERE oi.order_id = ?`,
          [order.id]
        );
        // Map order fields
        const mappedOrder = {
          ...order,
          total_amount: parseFloat(order.total || order.total_amount || 0),
          shipping_address: order.shipping_address || '',
          order_items: items.map(item => ({
            ...item,
            price: parseFloat(item.unit_price || item.price || 0)
          }))
        };
        return mappedOrder;
      })
    );

    res.json(ordersWithItems);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Server error fetching orders' });
  }
});

// Get single order
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    let query = `
      SELECT o.*, u.name as user_name, u.email as user_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.id = ?
    `;
    const params = [id];

    if (req.user.role !== 'admin') {
      query += ' AND o.user_id = ?';
      params.push(req.user.id);
    }

    const [orders] = await pool.execute(query, params);

    if (orders.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const [items] = await pool.execute(
      `SELECT oi.*, p.name, p.category 
       FROM order_items oi 
       JOIN products p ON oi.product_id = p.id 
       WHERE oi.order_id = ?`,
      [id]
    );

    const order = orders[0];
    res.json({
      ...order,
      total_amount: parseFloat(order.total || order.total_amount || 0),
      shipping_address: order.shipping_address || '',
      order_items: items.map(item => ({
        ...item,
        price: parseFloat(item.unit_price || item.price || 0)
      }))
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Server error fetching order' });
  }
});

// Create order
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { items, shipping_address } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Order items are required' });
    }

    // Calculate total
    let totalAmount = 0;
    for (const item of items) {
      const [products] = await pool.execute(
        'SELECT price, stock FROM products WHERE id = ?',
        [item.product_id]
      );

      if (products.length === 0) {
        return res.status(400).json({ error: `Product ${item.product_id} not found` });
      }

      if (products[0].stock < item.quantity) {
        return res.status(400).json({ 
          error: `Insufficient stock for product ${item.product_id}. Available: ${products[0].stock}` 
        });
      }

      totalAmount += products[0].price * item.quantity;
    }

    // Create order
    const [orderResult] = await pool.execute(
      'INSERT INTO orders (user_id, total_amount, status, shipping_address) VALUES (?, ?, ?, ?)',
      [req.user.id, totalAmount, 'pending', shipping_address || '']
    );

    const orderId = orderResult.insertId;

    // Create order items and update stock
    for (const item of items) {
      const [products] = await pool.execute(
        'SELECT price FROM products WHERE id = ?',
        [item.product_id]
      );

      await pool.execute(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, products[0].price]
      );

      // Update product stock
      await pool.execute(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }

    const [newOrder] = await pool.execute(
      `SELECT o.*, u.name as user_name, u.email as user_email
       FROM orders o
       JOIN users u ON o.user_id = u.id
       WHERE o.id = ?`,
      [orderId]
    );

    const [orderItems] = await pool.execute(
      `SELECT oi.*, p.name, p.category 
       FROM order_items oi 
       JOIN products p ON oi.product_id = p.id 
       WHERE oi.order_id = ?`,
      [orderId]
    );

    const order = newOrder[0];
    res.status(201).json({
      ...order,
      total_amount: parseFloat(order.total || order.total_amount || 0),
      shipping_address: order.shipping_address || '',
      order_items: orderItems.map(item => ({
        ...item,
        price: parseFloat(item.unit_price || item.price || 0)
      }))
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Server error creating order' });
  }
});

// Update order status (Admin only)
router.put('/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Valid statuses with new workflow options
    const validStatuses = [
      'pending',
      'processing',
      'shipped',
      'in_transit',
      'on_the_way_to_delivery_hub',
      'arrive_at_delivery_hub',
      'out_for_delivery',
      'delivered',
      'completed',
      'cancelled'
    ];
    
    // Status workflow for forward-only progression
    const statusWorkflow = [
      'pending',
      'processing',
      'shipped',
      'in_transit',
      'on_the_way_to_delivery_hub',
      'arrive_at_delivery_hub',
      'out_for_delivery',
      'delivered',
      'completed'
    ];
    
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Valid status is required' });
    }

    const [existing] = await pool.execute(
      'SELECT * FROM orders WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const currentOrder = existing[0];
    const currentStatus = currentOrder.status;

    // Prevent updates to completed or cancelled orders
    if (currentStatus === 'completed' || currentStatus === 'cancelled') {
      return res.status(400).json({ 
        error: `Cannot update order status. Order is already ${currentStatus === 'completed' ? 'completed' : 'cancelled'}.` 
      });
    }

    // Prevent updating to cancelled if trying to cancel a completed order
    if (status === 'cancelled' && currentStatus === 'completed') {
      return res.status(400).json({ error: 'Cannot cancel a completed order' });
    }

    // Prevent backward progression (can only move forward)
    // Allow cancelling from any status (except completed)
    if (status === 'cancelled' && currentStatus !== 'completed') {
      // Allow cancellation - no validation needed
    } else {
      // Check forward progression only if both statuses are in the workflow
      const currentIndex = statusWorkflow.indexOf(currentStatus);
      const newIndex = statusWorkflow.indexOf(status);
      
      // If current status is not in workflow (e.g., 'delivered' from old schema), allow any forward update
      if (currentIndex < 0) {
        // Current status is not in workflow (like 'delivered' or 'processing'), allow update to any valid status
        // This handles migration from old status values
      } else if (newIndex >= 0) {
        // Both statuses are in workflow, check forward progression
        if (newIndex < currentIndex) {
          return res.status(400).json({ 
            error: 'Cannot move order status backward. You can only progress forward in the workflow.' 
          });
        }
      }
      // If new status is not in workflow but is valid, allow it (handles 'delivered' status)
    }
    
    const dbStatus = status;

    await pool.execute(
      'UPDATE orders SET status = ? WHERE id = ?',
      [dbStatus, id]
    );

    const [updated] = await pool.execute(
      `SELECT o.*, u.name as user_name, u.email as user_email
       FROM orders o
       JOIN users u ON o.user_id = u.id
       WHERE o.id = ?`,
      [id]
    );

    const [items] = await pool.execute(
      `SELECT oi.*, p.name, p.category 
       FROM order_items oi 
       JOIN products p ON oi.product_id = p.id 
       WHERE oi.order_id = ?`,
      [id]
    );

    const order = updated[0];
    res.json({
      ...order,
      total_amount: parseFloat(order.total || order.total_amount || 0),
      shipping_address: order.shipping_address || '',
      order_items: items.map(item => ({
        ...item,
        price: parseFloat(item.unit_price || item.price || 0)
      }))
    });
  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({ error: 'Server error updating order' });
  }
});

// Delete order (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.execute(
      'SELECT * FROM orders WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await pool.execute('DELETE FROM orders WHERE id = ?', [id]);
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    console.error('Delete order error:', error);
    res.status(500).json({ error: 'Server error deleting order' });
  }
});

export default router;
