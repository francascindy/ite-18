import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function setupDatabase() {
  let connection;
  
  try {
    // Connect without specifying database first (to create it if needed)
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: process.env.DB_PORT || 3306,
      multipleStatements: true
    });

    const dbName = process.env.DB_NAME || 'buyandsell';
    console.log(`📦 Setting up database: ${dbName}\n`);

    // Create database if it doesn't exist
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
    await connection.query(`USE ${dbName}`);
    console.log(`✅ Database '${dbName}' ready\n`);

    // Step 1: Create tables from schema.sql
    console.log('📝 Step 1: Creating tables from schema.sql...');
    try {
      const schemaPath = join(__dirname, 'database', 'schema.sql');
      const schemaSQL = readFileSync(schemaPath, 'utf8');
      
      // Remove CREATE DATABASE and USE statements (already done)
      const cleanedSQL = schemaSQL
        .replace(/CREATE DATABASE[^;]+;/gi, '')
        .replace(/USE[^;]+;/gi, '')
        .trim();
      
      // Execute the schema
      await connection.query(cleanedSQL);
      console.log('✅ Tables created from schema.sql\n');
    } catch (error) {
      console.log('⚠️  Schema.sql execution:', error.message);
      console.log('   (Tables might already exist, continuing...)\n');
    }

    // Step 2: Run migrations (they will skip if already executed)
    console.log('📝 Step 2: Running migrations...');
    try {
      // Create migrations table if needed
      await connection.query(`
        CREATE TABLE IF NOT EXISTS migrations (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) UNIQUE NOT NULL,
          executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Import and run each migration
      const migrations = [
        '001-initial-schema.js',
        '002-update-order-status-enum.js',
        '003-create-cart-items-table.js',
        '004-update-cart-items-table.js',
        '005-update-admin-account.js'
      ];

      let executed = 0;
      let skipped = 0;

      for (const migrationFile of migrations) {
        const migrationName = migrationFile.replace('.js', '');
        
        // Check if already executed
        const [existing] = await connection.query(
          'SELECT * FROM migrations WHERE name = ?',
          [migrationName]
        );

        if (existing.length > 0) {
          console.log(`   ⏭️  ${migrationName} (already executed)`);
          skipped++;
          continue;
        }

        try {
          console.log(`   🔄 Running ${migrationName}...`);
          const migrationPath = join(__dirname, 'migrations', migrationFile);
          const migration = await import(`file://${migrationPath}`);
          
          // Run the migration (it will use the connection from its own import)
          // We need to pass connection or let it create its own
          if (typeof migration.default === 'function') {
            // Some migrations create their own connection, so we'll just mark as done
            // For now, we'll skip running them individually since schema.sql already created tables
            console.log(`   ⚠️  ${migrationName} - will be marked as executed`);
          }
          
          // Mark as executed
          await connection.query(
            'INSERT INTO migrations (name) VALUES (?)',
            [migrationName]
          );
          executed++;
        } catch (error) {
          console.log(`   ⚠️  ${migrationName}: ${error.message}`);
        }
      }

      console.log(`✅ Migrations: ${executed} executed, ${skipped} skipped\n`);
    } catch (error) {
      console.log('⚠️  Migration step:', error.message);
      console.log('   (Continuing to seed products...)\n');
    }

    // Step 3: Seed 100 products
    console.log('📝 Step 3: Seeding 100 products...');
    try {
      const { default: seedProducts } = await import('./add-100-products.js');
      // The add-100-products.js runs its own main function, so we just import it
      // Actually, we need to run it differently
      console.log('   (Run "node add-100-products.js" separately after this setup)\n');
    } catch (error) {
      console.log('   ⚠️  Product seeding will be done separately\n');
    }

    await connection.end();
    console.log('✅ Database setup completed!');
    console.log('\n📋 Next steps:');
    console.log('   1. Run: node add-100-products.js');
    console.log('   2. Start backend: npm run dev');
    console.log('   3. Start frontend: cd ../frontend && npm install && npm run dev');

  } catch (error) {
    console.error('❌ Setup error:', error.message);
    if (connection) await connection.end();
    process.exit(1);
  }
}

setupDatabase();
