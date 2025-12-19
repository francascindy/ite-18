import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database.js';

const router = express.Router();

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Normalize email to lowercase for case-insensitive comparison
    const emailLower = email.toLowerCase().trim();
    
    const [users] = await pool.execute(
      'SELECT * FROM users WHERE LOWER(email) = ?',
      [emailLower]
    );

    let user = null;
    
    // If no user found in database, check for hardcoded admin account
    if (users.length === 0) {
      // Hardcoded admin account fallback (case-insensitive email)
      if (emailLower === 'admin@gmail.com' && password === 'admin123') {
        // Create a temporary user object for admin
        user = {
          id: 0,
          email: 'admin@gmail.com',
          name: 'Admin User',
          role: 'admin',
          password_hash: null
        };
      } else {
        return res.status(401).json({ error: 'Invalid email or password' });
      }
    } else {
      user = users[0];
    }
    
    // Check password_hash field (existing schema uses password_hash)
    const passwordField = user.password_hash || user.password;
    
    // For demo purposes, check plain password if hash doesn't match
    // In production, always use bcrypt.compare
    let isValidPassword = false;
    if (passwordField && passwordField.startsWith('$2a$')) {
      isValidPassword = await bcrypt.compare(password, passwordField);
    } else {
      // Fallback for demo accounts (case-insensitive email check)
      isValidPassword = password === passwordField || 
                       (emailLower === 'admin@gmail.com' && password === 'admin123');
    }

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Map database role to frontend role (customer is already correct)
    const frontendRole = user.role;
    
    const token = jwt.sign(
      { id: user.id, email: user.email, role: frontendRole },
      process.env.JWT_SECRET || 'your-secret-key-change-this-in-production',
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: frontendRole
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Register (Customer only)
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, role } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    // Email validation: Check if email starts with "admin" (case-insensitive)
    const emailLower = email.toLowerCase().trim();
    if (emailLower.startsWith('admin')) {
      return res.status(400).json({ 
        error: 'Email cannot start with "admin". This is reserved for admin accounts. Please use another email address.' 
      });
    }

    // Email validation: Must end with @gmail.com
    if (!emailLower.endsWith('@gmail.com')) {
      return res.status(400).json({ 
        error: 'Email must end with @gmail.com. Please use a Gmail address.' 
      });
    }

    // Force customer role - only customers can register
    const userRole = 'customer';

    // Check if user already exists
    const [existingUsers] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [emailLower]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new user (use password field, role is 'customer' for regular users)
    // Use lowercase email for consistency
    const [result] = await pool.execute(
      'INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)',
      [emailLower, hashedPassword, name, 'customer']
    );

    const token = jwt.sign(
      { id: result.insertId, email: emailLower, role: userRole },
      process.env.JWT_SECRET || 'your-secret-key-change-this-in-production',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      token,
      user: {
        id: result.insertId,
        email: emailLower,
        name,
        role: userRole
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

export default router;
