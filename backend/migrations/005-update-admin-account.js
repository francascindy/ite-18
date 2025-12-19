import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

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
      ['005-update-admin-account']
    );

    if (existing.length > 0) {
      console.log('⚠️  Migration 005-update-admin-account already executed');
      return;
    }

    console.log('📝 Running migration: 005-update-admin-account');

    // Check for existing admin accounts
    const [adminAccounts] = await connection.query(
      "SELECT * FROM users WHERE role = 'admin' OR LOWER(email) LIKE 'admin%@%'"
    );

    console.log(`Found ${adminAccounts.length} admin account(s)`);

    // Hash the new password
    const hashedPassword = await bcrypt.hash('admin123', 10);

    // Update or create admin@gmail.com account
    const [existingAdmin] = await connection.query(
      "SELECT * FROM users WHERE LOWER(email) = 'admin@gmail.com'"
    );

    if (existingAdmin.length > 0) {
      // Update existing admin account
      await connection.query(
        `UPDATE users 
         SET email = 'admin@gmail.com', 
             password_hash = ?,
             name = 'Admin User',
             role = 'admin'
         WHERE LOWER(email) = 'admin@gmail.com'`,
        [hashedPassword]
      );
      console.log('✅ Updated admin account to admin@gmail.com with password admin123');
    } else {
      // Check if there's any admin account to update
      if (adminAccounts.length > 0) {
        // Update the first admin account found
        await connection.query(
          `UPDATE users 
           SET email = 'admin@gmail.com', 
               password_hash = ?,
               name = 'Admin User',
               role = 'admin'
           WHERE id = ?`,
          [hashedPassword, adminAccounts[0].id]
        );
        console.log(`✅ Updated admin account (ID: ${adminAccounts[0].id}) to admin@gmail.com with password admin123`);
      } else {
        // Create new admin account
        await connection.query(
          `INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)`,
          ['admin@gmail.com', hashedPassword, 'Admin User', 'admin']
        );
        console.log('✅ Created new admin account: admin@gmail.com / admin123');
      }
    }

    // Record migration
    await connection.query(
      'INSERT INTO migrations (name) VALUES (?)',
      ['005-update-admin-account']
    );

    console.log('✅ Migration 005-update-admin-account completed successfully');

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
