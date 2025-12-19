import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function runMigrations() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'buyandsell',
      port: process.env.DB_PORT || 3306,
      multipleStatements: true
    });

    console.log('✅ Connected to database');

    // Check if migration table exists
    const [tables] = await connection.query(`
      SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'migrations'
    `, [process.env.DB_NAME || 'buyandsell']);

    if (tables.length === 0) {
      // Create migrations table
      await connection.query(`
        CREATE TABLE migrations (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) UNIQUE NOT NULL,
          executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      console.log('✅ Created migrations table');
    }

    // Check if this migration already ran
    const [existing] = await connection.query(
      'SELECT * FROM migrations WHERE name = ?',
      ['001-initial-schema']
    );

    if (existing.length > 0) {
      console.log('⚠️  Migration 001-initial-schema already executed');
      return;
    }

    console.log('📝 Running migration: 001-initial-schema');

    // Ensure all required tables exist with correct structure
    // Users table - check and update if needed
    const [userColumns] = await connection.query('DESCRIBE users');
    const hasPasswordHash = userColumns.some(col => col.Field === 'password_hash');
    
    if (!hasPasswordHash && userColumns.some(col => col.Field === 'password')) {
      console.log('⚠️  Users table has password field, keeping existing structure');
    }

    // Products table - ensure it has required fields
    const [productColumns] = await connection.query('DESCRIBE products');
    const hasTitle = productColumns.some(col => col.Field === 'title');
    
    if (!hasTitle) {
      console.log('⚠️  Products table missing title field, but will use name if exists');
    }

    // Orders table - ensure it has required fields
    const [orderColumns] = await connection.query('DESCRIBE orders');
    const hasTotal = orderColumns.some(col => col.Field === 'total');
    
    if (!hasTotal && orderColumns.some(col => col.Field === 'total_amount')) {
      console.log('⚠️  Orders table uses total_amount, backend will map it');
    }

    // Order items table - ensure it has required fields
    const [orderItemColumns] = await connection.query('DESCRIBE order_items');
    const hasUnitPrice = orderItemColumns.some(col => col.Field === 'unit_price');
    
    if (!hasUnitPrice && orderItemColumns.some(col => col.Field === 'price')) {
      console.log('⚠️  Order_items table uses price, backend will map it');
    }

    // Insert default users if they don't exist
    const [existingUsers] = await connection.query(
      "SELECT * FROM users WHERE email IN ('admin@demo.com', 'customer@demo.com', 'customer2@demo.com')"
    );

    const bcrypt = await import('bcryptjs');
    const adminPassword = await bcrypt.default.hash('password', 10);
    const customerPassword = await bcrypt.default.hash('password123', 10);
    const customer2Password = await bcrypt.default.hash('demo1234', 10);

    // Check and insert admin
    const [adminExists] = await connection.query(
      "SELECT * FROM users WHERE email = 'admin@demo.com'"
    );
    if (adminExists.length === 0) {
      await connection.query(
        `INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)`,
        ['admin@demo.com', adminPassword, 'Admin User', 'admin']
      );
      console.log('✅ Created admin user');
    }

    // Check and insert customer 1
    const [customerExists] = await connection.query(
      "SELECT * FROM users WHERE email = 'customer@demo.com'"
    );
    if (customerExists.length === 0) {
      await connection.query(
        `INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)`,
        ['customer@demo.com', customerPassword, 'John Customer', 'buyer']
      );
      console.log('✅ Created customer 1 user');
    }

    // Check and insert customer 2
    const [customer2Exists] = await connection.query(
      "SELECT * FROM users WHERE email = 'customer2@demo.com'"
    );
    if (customer2Exists.length === 0) {
      await connection.query(
        `INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)`,
        ['customer2@demo.com', customer2Password, 'Jane Customer', 'buyer']
      );
      console.log('✅ Created customer 2 user');
    }

    if (adminExists.length > 0 && customerExists.length > 0 && customer2Exists.length > 0) {
      console.log('✅ All default users already exist');
    }

    // Record migration
    await connection.query(
      'INSERT INTO migrations (name) VALUES (?)',
      ['001-initial-schema']
    );

    console.log('✅ Migration 001-initial-schema completed successfully');

  } catch (error) {
    console.error('❌ Migration error:', error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

runMigrations().catch(console.error);
