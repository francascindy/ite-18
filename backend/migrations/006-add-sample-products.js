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
      ['006-add-sample-products']
    );

    if (existing.length > 0) {
      console.log('⚠️  Migration 006-add-sample-products already executed');
      console.log('⚠️  To re-run, delete the migration record first');
      return;
    }

    console.log('📝 Running migration: 006-add-sample-products');

    // Check current product count
    const [productCount] = await connection.query('SELECT COUNT(*) as count FROM products');
    const currentCount = productCount[0].count;
    console.log(`Current products in database: ${currentCount}`);

    // Sample products data
    const sampleProducts = [
      {
        title: 'Modern Sofa Set',
        description: 'Comfortable 3-seater sofa with modern design, perfect for your living room. Features plush cushions and sturdy wooden frame.',
        price: 1299.99,
        category: 'Sofa',
        stock: 15
      },
      {
        title: 'Ergonomic Office Chair',
        description: 'Premium ergonomic chair with lumbar support and adjustable height. Perfect for long work sessions.',
        price: 299.99,
        category: 'Chair',
        stock: 30
      },
      {
        title: 'Dining Table Set',
        description: 'Elegant 6-seater dining table with matching chairs. Made from high-quality wood with a polished finish.',
        price: 899.99,
        category: 'Table',
        stock: 12
      },
      {
        title: 'King Size Bed Frame',
        description: 'Luxurious king-size bed frame with storage drawers. Features a modern design with ample storage space.',
        price: 1599.99,
        category: 'Bed',
        stock: 8
      },
      {
        title: 'Coffee Table',
        description: 'Modern glass-top coffee table with wooden legs. Perfect centerpiece for your living room.',
        price: 249.99,
        category: 'Table',
        stock: 25
      },
      {
        title: 'Recliner Chair',
        description: 'Comfortable leather recliner with footrest and side pockets. Ideal for relaxation and reading.',
        price: 599.99,
        category: 'Chair',
        stock: 10
      },
      {
        title: 'Sectional Sofa',
        description: 'Spacious L-shaped sectional sofa perfect for large living rooms. Features multiple cushions and modern design.',
        price: 1899.99,
        category: 'Sofa',
        stock: 6
      },
      {
        title: 'Study Desk',
        description: 'Sturdy wooden study desk with drawers and cable management. Perfect for home office or study room.',
        price: 349.99,
        category: 'Table',
        stock: 20
      },
      {
        title: 'Queen Size Bed',
        description: 'Elegant queen-size bed with upholstered headboard. Features a classic design with modern comfort.',
        price: 1199.99,
        category: 'Bed',
        stock: 14
      },
      {
        title: 'Bar Stool Set',
        description: 'Set of 2 modern bar stools with adjustable height. Features comfortable seating and sleek design.',
        price: 199.99,
        category: 'Chair',
        stock: 18
      },
      {
        title: 'Console Table',
        description: 'Sleek console table perfect for entryways and hallways. Features elegant design with storage shelf.',
        price: 279.99,
        category: 'Table',
        stock: 22
      },
      {
        title: 'Loveseat Sofa',
        description: 'Compact 2-seater loveseat ideal for smaller spaces. Features comfortable cushions and modern style.',
        price: 799.99,
        category: 'Sofa',
        stock: 16
      },
      {
        title: 'Accent Chair',
        description: 'Stylish accent chair with velvet upholstery. Perfect for adding elegance to any room.',
        price: 449.99,
        category: 'Chair',
        stock: 12
      },
      {
        title: 'Side Table',
        description: 'Compact side table with drawer. Perfect for placing next to sofas or beds.',
        price: 179.99,
        category: 'Table',
        stock: 28
      },
      {
        title: 'Twin Size Bed',
        description: 'Compact twin-size bed frame perfect for kids rooms or guest bedrooms. Features simple, clean design.',
        price: 699.99,
        category: 'Bed',
        stock: 20
      }
    ];

    // Insert products (skip if already exists based on title)
    let insertedCount = 0;
    let skippedCount = 0;

    for (const product of sampleProducts) {
      try {
        // Check if product already exists
        const [existing] = await connection.query(
          'SELECT * FROM products WHERE title = ?',
          [product.title]
        );

        if (existing.length === 0) {
          // Check if rating and reviews columns exist
          const [columns] = await connection.query('DESCRIBE products');
          const hasRating = columns.some(col => col.Field === 'rating');
          const hasReviews = columns.some(col => col.Field === 'reviews');
          
          if (hasRating && hasReviews) {
            await connection.query(
              `INSERT INTO products (title, description, price, category, stock, rating, reviews) 
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
              [
                product.title,
                product.description,
                product.price,
                product.category,
                product.stock,
                4.5 + Math.random() * 0.5, // Random rating between 4.5 and 5.0
                Math.floor(Math.random() * 30) + 10 // Random reviews between 10 and 40
              ]
            );
          } else {
            // Insert without rating and reviews if columns don't exist
            await connection.query(
              `INSERT INTO products (title, description, price, category, stock) 
               VALUES (?, ?, ?, ?, ?)`,
              [
                product.title,
                product.description,
                product.price,
                product.category,
                product.stock
              ]
            );
          }
          insertedCount++;
        } else {
          skippedCount++;
        }
      } catch (error) {
        console.error(`Error inserting product "${product.title}":`, error.message);
      }
    }

    console.log(`✅ Inserted ${insertedCount} new products`);
    if (skippedCount > 0) {
      console.log(`⚠️  Skipped ${skippedCount} products (already exist)`);
    }

    // Record migration
    await connection.query(
      'INSERT INTO migrations (name) VALUES (?)',
      ['006-add-sample-products']
    );

    // Final count
    const [finalCount] = await connection.query('SELECT COUNT(*) as count FROM products');
    console.log(`✅ Total products in database: ${finalCount[0].count}`);
    console.log('✅ Migration 006-add-sample-products completed successfully');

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
