import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { readdir } from 'fs/promises';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function runAllMigrations() {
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

    console.log('✅ Connected to database:', process.env.DB_NAME || 'buyandsell');

    // Create migrations table if it doesn't exist
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS migrations (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) UNIQUE NOT NULL,
          executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      console.log('✅ Migrations table ready\n');
    } catch (error) {
      console.log('⚠️  Migrations table check:', error.message);
    }

    // Get all migration files in order
    const migrationsDir = join(__dirname, 'migrations');
    const files = await readdir(migrationsDir);
    const migrationFiles = files
      .filter(f => f.endsWith('.js') && f.match(/^\d{3}-/))
      .sort();

    console.log(`📦 Found ${migrationFiles.length} migration files\n`);

    let executed = 0;
    let skipped = 0;

    for (const file of migrationFiles) {
      const migrationName = file.replace('.js', '');
      
      // Check if already executed
      const [existing] = await connection.query(
        'SELECT * FROM migrations WHERE name = ?',
        [migrationName]
      );

      if (existing.length > 0) {
        console.log(`⏭️  Skipped: ${migrationName} (already executed)`);
        skipped++;
        continue;
      }

      try {
        console.log(`🔄 Running: ${migrationName}...`);
        
        // Import and run the migration
        const migrationPath = join(migrationsDir, file);
        const migrationModule = await import(`file://${migrationPath}`);
        
        // Most migrations export a default function or have a run function
        if (typeof migrationModule.default === 'function') {
          await migrationModule.default(connection);
        } else if (typeof migrationModule.runMigration === 'function') {
          await migrationModule.runMigration(connection);
        } else {
          // Try to execute the migration file directly
          // Some migrations might need connection passed
          const migrationCode = await import(migrationPath);
          if (migrationCode.default) {
            await migrationCode.default(connection);
          }
        }

        // Mark as executed
        await connection.query(
          'INSERT INTO migrations (name) VALUES (?)',
          [migrationName]
        );

        console.log(`✅ Completed: ${migrationName}\n`);
        executed++;
      } catch (error) {
        console.error(`❌ Error in ${migrationName}:`, error.message);
        // Continue with next migration
      }
    }

    console.log('\n📊 Migration Summary:');
    console.log(`   ✅ Executed: ${executed}`);
    console.log(`   ⏭️  Skipped: ${skipped}`);
    console.log(`   📦 Total: ${migrationFiles.length}`);

    await connection.end();
    console.log('\n🔌 Connection closed');
  } catch (error) {
    console.error('❌ Migration error:', error.message);
    if (connection) await connection.end();
    process.exit(1);
  }
}

runAllMigrations();
