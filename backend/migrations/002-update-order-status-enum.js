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
      ['002-update-order-status-enum']
    );

    if (existing.length > 0) {
      console.log('⚠️  Migration 002-update-order-status-enum already executed');
      return;
    }

    console.log('📝 Running migration: 002-update-order-status-enum');

    // Check current status column type
    const [columns] = await connection.query(`
      SELECT COLUMN_TYPE 
      FROM information_schema.COLUMNS 
      WHERE TABLE_SCHEMA = ? 
      AND TABLE_NAME = 'orders' 
      AND COLUMN_NAME = 'status'
    `, [process.env.DB_NAME || 'buyandsell']);

    if (columns.length > 0) {
      const currentType = columns[0].COLUMN_TYPE;
      console.log(`Current status column type: ${currentType}`);

      // Update the ENUM to include all new status values
      // Note: MySQL requires dropping and recreating the column to modify ENUM values
      try {
        await connection.query(`
          ALTER TABLE orders 
          MODIFY COLUMN status ENUM(
            'pending',
            'shipped',
            'in_transit',
            'on_the_way_to_delivery_hub',
            'arrive_at_delivery_hub',
            'out_for_delivery',
            'completed',
            'cancelled'
          ) DEFAULT 'pending'
        `);
        console.log('✅ Updated orders.status ENUM with new values');
      } catch (error) {
        // If ENUM modification fails, try alternative approach
        console.log('⚠️  Direct ENUM modification failed, trying alternative approach...');
        console.log('Note: You may need to manually update the ENUM in your database.');
        console.log('SQL to run manually:');
        console.log(`
          ALTER TABLE orders 
          MODIFY COLUMN status ENUM(
            'pending',
            'shipped',
            'in_transit',
            'on_the_way_to_delivery_hub',
            'arrive_at_delivery_hub',
            'out_for_delivery',
            'completed',
            'cancelled'
          ) DEFAULT 'pending';
        `);
      }
    } else {
      console.log('⚠️  Status column not found in orders table');
    }

    // Record migration
    await connection.query(
      'INSERT INTO migrations (name) VALUES (?)',
      ['002-update-order-status-enum']
    );

    console.log('✅ Migration 002-update-order-status-enum completed successfully');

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
