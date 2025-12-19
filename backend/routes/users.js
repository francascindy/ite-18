import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get current user profile - Authenticated users only
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Handle hardcoded admin (id: 0)
    if (userId === 0) {
      return res.json({
        id: 0,
        email: 'admin@gmail.com',
        name: 'Admin User',
        role: 'admin',
        created_at: null // Admin account doesn't have a created_at in database
      });
    }

    // Fetch user from database
    const [users] = await pool.execute(
      `SELECT id, email, name, role, created_at, updated_at 
       FROM users 
       WHERE id = ?`,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = users[0];
    
    // Map database role to frontend role (customer is already correct)
    const frontendRole = user.role;

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: frontendRole,
      created_at: user.created_at,
      updated_at: user.updated_at
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Server error fetching profile' });
  }
});

// Get all customers - Admin only
router.get('/customers', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Fetch all users with role 'customer'
    const [users] = await pool.execute(
      `SELECT id, email, name, role, created_at, updated_at 
       FROM users 
       WHERE role = 'customer' 
       ORDER BY created_at DESC`
    );

    // Map users to include formatted dates and exclude sensitive data
    const customers = users.map(user => ({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      created_at: user.created_at,
      updated_at: user.updated_at
    }));

    res.json(customers);
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ error: 'Server error fetching customers' });
  }
});

export default router;
