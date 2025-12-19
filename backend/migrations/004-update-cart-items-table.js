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
      ['004-update-cart-items-table']
    );

    if (existing.length > 0) {
      console.log('⚠️  Migration 004-update-cart-items-table already executed');
      return;
    }

    console.log('📝 Running migration: 004-update-cart-items-table');

    // Check if cart_items table exists
    const [cartItemsTable] = await connection.query(`
      SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'cart_items'
    `, [process.env.DB_NAME || 'buyandsell']);

    if (cartItemsTable.length > 0) {
      // Check existing columns
      const [columns] = await connection.query('DESCRIBE cart_items');
      const columnNames = columns.map(col => col.Field);

      // Add missing columns
      if (!columnNames.includes('user_id')) {
        try {
          await connection.query(`
            ALTER TABLE cart_items 
            ADD COLUMN user_id INT NOT NULL AFTER id
          `);
          console.log('✅ Added user_id column');
        } catch (error) {
          console.log('⚠️  Error adding user_id:', error.message);
        }
      }

      if (!columnNames.includes('created_at')) {
        try {
          await connection.query(`
            ALTER TABLE cart_items 
            ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          `);
          console.log('✅ Added created_at column');
        } catch (error) {
          console.log('⚠️  Error adding created_at:', error.message);
        }
      }

      if (!columnNames.includes('updated_at')) {
        try {
          await connection.query(`
            ALTER TABLE cart_items 
            ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
          `);
          console.log('✅ Added updated_at column');
        } catch (error) {
          console.log('⚠️  Error adding updated_at:', error.message);
        }
      }

      // Add foreign key constraints if they don't exist
      try {
        const [fkCheck] = await connection.query(`
          SELECT CONSTRAINT_NAME 
          FROM information_schema.KEY_COLUMN_USAGE 
          WHERE TABLE_SCHEMA = ? 
          AND TABLE_NAME = 'cart_items' 
          AND CONSTRAINT_NAME LIKE '%user_id%'
        `, [process.env.DB_NAME || 'buyandsell']);

        if (fkCheck.length === 0 && columnNames.includes('user_id')) {
          await connection.query(`
            ALTER TABLE cart_items 
            ADD CONSTRAINT fk_cart_user 
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
          `);
          console.log('✅ Added foreign key constraint for user_id');
        }
      } catch (error) {
        console.log('⚠️  Error adding foreign key (may already exist):', error.message);
      }

      try {
        const [fkCheck2] = await connection.query(`
          SELECT CONSTRAINT_NAME 
          FROM information_schema.KEY_COLUMN_USAGE 
          WHERE TABLE_SCHEMA = ? 
          AND TABLE_NAME = 'cart_items' 
          AND CONSTRAINT_NAME LIKE '%product_id%'
        `, [process.env.DB_NAME || 'buyandsell']);

        if (fkCheck2.length === 0 && columnNames.includes('product_id')) {
          await connection.query(`
            ALTER TABLE cart_items 
            ADD CONSTRAINT fk_cart_product 
            FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
          `);
          console.log('✅ Added foreign key constraint for product_id');
        }
      } catch (error) {
        console.log('⚠️  Error adding foreign key (may already exist):', error.message);
      }

      // Add unique constraint if it doesn't exist
      try {
        const [uniqueCheck] = await connection.query(`
          SELECT CONSTRAINT_NAME 
          FROM information_schema.KEY_COLUMN_USAGE 
          WHERE TABLE_SCHEMA = ? 
          AND TABLE_NAME = 'cart_items' 
          AND CONSTRAINT_NAME = 'unique_user_product'
        `, [process.env.DB_NAME || 'buyandsell']);

        if (uniqueCheck.length === 0 && columnNames.includes('user_id') && columnNames.includes('product_id')) {
          await connection.query(`
            ALTER TABLE cart_items 
            ADD UNIQUE KEY unique_user_product (user_id, product_id)
          `);
          console.log('✅ Added unique constraint for user_id and product_id');
        }
      } catch (error) {
        console.log('⚠️  Error adding unique constraint (may already exist):', error.message);
      }
    } else {
      console.log('⚠️  cart_items table does not exist. Please run migration 003 first.');
    }

    // Record migration
    await connection.query(
      'INSERT INTO migrations (name) VALUES (?)',
      ['004-update-cart-items-table']
    );

    console.log('✅ Migration 004-update-cart-items-table completed successfully');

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
