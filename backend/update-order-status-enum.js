import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function updateOrderStatusEnum() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'buyandsell2',
      port: process.env.DB_PORT || 3306,
    });

    console.log('📦 Updating orders table status ENUM...\n');

    // Update the ENUM to include all new statuses
    await connection.query(`
      ALTER TABLE orders 
      MODIFY COLUMN status ENUM(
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
      ) DEFAULT 'pending'
    `);

    console.log('✅ Orders table status ENUM updated successfully!\n');
    console.log('📋 Available statuses:');
    console.log('   - pending');
    console.log('   - processing');
    console.log('   - shipped');
    console.log('   - in_transit');
    console.log('   - on_the_way_to_delivery_hub');
    console.log('   - arrive_at_delivery_hub');
    console.log('   - out_for_delivery');
    console.log('   - delivered');
    console.log('   - completed');
    console.log('   - cancelled');

    await connection.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (connection) await connection.end();
    process.exit(1);
  }
}

updateOrderStatusEnum();

