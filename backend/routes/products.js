import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all products
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category && category !== 'All') {
      query += ' AND category = ?';
      params.push(category);
    }

    if (search) {
      query += ' AND (name LIKE ? OR description LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    query += ' ORDER BY created_at DESC';

    const [products] = await pool.execute(query, params);
    // Map database fields to frontend expected fields (no images)
    const mappedProducts = products.map(p => {
      const stock = p.stock || 0;
      return {
        id: p.id,
        name: p.name,
        description: p.description,
        price: parseFloat(p.price),
        category: p.category,
        stock: stock,
        stock_status: stock <= 10 ? 'Low Stock' : 'Available',
        rating: parseFloat(p.rating || 0),
        reviews: p.reviews || 0,
        created_at: p.created_at,
        updated_at: p.updated_at
      };
    });
    res.json(mappedProducts);
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Server error fetching products' });
  }
});

// Get random products for dashboard
router.get('/random', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 15;
    
    const query = `
      SELECT * FROM products 
      ORDER BY RAND()
      LIMIT ?
    `;

    const [products] = await pool.execute(query, [limit]);

    const mappedProducts = products.map(p => {
      const stock = p.stock || 0;
      return {
        id: p.id,
        name: p.name,
        description: p.description,
        price: parseFloat(p.price),
        category: p.category,
        stock: stock,
        stock_status: stock <= 10 ? 'Low Stock' : 'Available',
        rating: parseFloat(p.rating || 0),
        reviews: p.reviews || 0,
        created_at: p.created_at,
        updated_at: p.updated_at
      };
    });
    
    res.json(mappedProducts);
  } catch (error) {
    console.error('Get random products error:', error);
    res.status(500).json({ error: 'Server error fetching random products' });
  }
});

// Get all categories
router.get('/categories', async (req, res) => {
  try {
    const [categories] = await pool.execute(
      'SELECT DISTINCT category FROM products WHERE category IS NOT NULL ORDER BY category ASC'
    );
    res.json(categories.map(c => c.category));
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Server error fetching categories' });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [products] = await pool.execute(
      'SELECT * FROM products WHERE id = ?',
      [id]
    );

    if (products.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const product = products[0];
    const stock = product.stock || 0;
    // Map database fields to frontend expected fields (no images)
    res.json({
      id: product.id,
      name: product.name,
      description: product.description,
      price: parseFloat(product.price),
      category: product.category,
      stock: stock,
      stock_status: stock <= 10 ? 'Low Stock' : 'Available',
      rating: parseFloat(product.rating || 0),
      reviews: product.reviews || 0,
      created_at: product.created_at,
      updated_at: product.updated_at
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: 'Server error fetching product' });
  }
});

// Create product (Admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, description, price, category, stock } = req.body;

    if (!name || !price || !category || stock === undefined) {
      return res.status(400).json({ error: 'Name, price, category, and stock are required' });
    }

    // Insert product
    const [result] = await pool.execute(
      'INSERT INTO products (name, description, price, category, stock) VALUES (?, ?, ?, ?, ?)',
      [name, description || '', parseFloat(price), category, parseInt(stock)]
    );

    const [newProduct] = await pool.execute(
      'SELECT * FROM products WHERE id = ?',
      [result.insertId]
    );

    const product = newProduct[0];
    res.status(201).json({
      id: product.id,
      name: product.name,
      description: product.description,
      price: parseFloat(product.price),
      category: product.category,
      stock: product.stock,
      rating: parseFloat(product.rating || 0),
      reviews: product.reviews || 0
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Server error creating product' });
  }
});

// Update product (Admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, category, stock } = req.body;

    // Check if product exists
    const [existing] = await pool.execute(
      'SELECT * FROM products WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const existingProduct = existing[0];
    await pool.execute(
      'UPDATE products SET name = ?, description = ?, price = ?, category = ?, stock = ? WHERE id = ?',
      [
        name || existingProduct.name,
        description !== undefined ? description : existingProduct.description,
        price !== undefined ? parseFloat(price) : existingProduct.price,
        category || existingProduct.category,
        stock !== undefined ? parseInt(stock) : existingProduct.stock,
        id
      ]
    );

    const [updated] = await pool.execute(
      'SELECT * FROM products WHERE id = ?',
      [id]
    );

    const product = updated[0];
    res.json({
      id: product.id,
      name: product.name,
      description: product.description,
      price: parseFloat(product.price),
      category: product.category,
      stock: product.stock,
      rating: parseFloat(product.rating || 0),
      reviews: product.reviews || 0
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Server error updating product' });
  }
});

// Delete product (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if product exists
    const [existing] = await pool.execute(
      'SELECT * FROM products WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    await pool.execute('DELETE FROM products WHERE id = ?', [id]);
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Server error deleting product' });
  }
});

export default router;
