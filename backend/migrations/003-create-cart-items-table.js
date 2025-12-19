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
      ['003-create-cart-items-table']
    );

    if (existing.length > 0) {
      console.log('⚠️  Migration 003-create-cart-items-table already executed');
      return;
    }

    console.log('📝 Running migration: 003-create-cart-items-table');

    // Check if cart_items table already exists
    const [cartItemsTable] = await connection.query(`
      SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'cart_items'
    `, [process.env.DB_NAME || 'buyandsell']);

    if (cartItemsTable.length === 0) {
      // Create cart_items table
      await connection.query(`
        CREATE TABLE cart_items (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          product_id INT NOT NULL,
          quantity INT NOT NULL DEFAULT 1,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
          UNIQUE KEY unique_user_product (user_id, product_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
      `);
      console.log('✅ Created cart_items table');
    } else {
      console.log('⚠️  cart_items table already exists, checking structure...');
      
      // Check if table has required columns
      const [columns] = await connection.query('DESCRIBE cart_items');
      const columnNames = columns.map(col => col.Field);
      
      const requiredColumns = ['id', 'user_id', 'product_id', 'quantity', 'created_at', 'updated_at'];
      const missingColumns = requiredColumns.filter(col => !columnNames.includes(col));
      
      if (missingColumns.length > 0) {
        console.log(`⚠️  Missing columns: ${missingColumns.join(', ')}`);
        console.log('⚠️  Please manually add missing columns or drop and recreate the table');
      } else {
        console.log('✅ cart_items table structure is correct');
      }
    }

    // Record migration
    await connection.query(
      'INSERT INTO migrations (name) VALUES (?)',
      ['003-create-cart-items-table']
    );

    console.log('✅ Migration 003-create-cart-items-table completed successfully');

  } catch (error) {
    console.error('❌ Migration error:', error.message);
    console.error('Full error:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

runMigrations().catch(console.error);
