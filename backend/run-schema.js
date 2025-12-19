import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function runSchema() {
  let connection;
  
  try {
    // Connect without database first
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: process.env.DB_PORT || 3306,
      multipleStatements: true
    });

    const dbName = process.env.DB_NAME || 'buyandsell2';
    console.log(`📦 Setting up database: ${dbName}\n`);

    // Create database if it doesn't exist
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
    await connection.query(`USE ${dbName}`);
    console.log(`✅ Database '${dbName}' ready\n`);

    // Read and execute schema.sql
    console.log('📝 Creating tables from schema.sql...');
    const schemaPath = join(__dirname, 'database', 'schema.sql');
    const schemaSQL = readFileSync(schemaPath, 'utf8');
    
    // Remove CREATE DATABASE and USE statements more carefully
    // Match the full statement including IF NOT EXISTS and database name
    let cleanedSQL = schemaSQL
      .replace(/CREATE\s+DATABASE\s+IF\s+NOT\s+EXISTS\s+\w+\s*;/gi, '')
      .replace(/CREATE\s+DATABASE\s+\w+\s*;/gi, '')
      .replace(/USE\s+\w+\s*;/gi, '')
      .trim();
    
    // Remove SQL comments (-- style) - do this before splitting
    cleanedSQL = cleanedSQL.replace(/--[^\r\n]*/g, '');
    
    // Split statements more intelligently by tracking parentheses
    // This ensures we don't split inside CREATE TABLE (...) blocks
    const statements = [];
    let currentStatement = '';
    let parenDepth = 0;
    let inString = false;
    let stringChar = '';
    
    for (let i = 0; i < cleanedSQL.length; i++) {
      const char = cleanedSQL[i];
      const nextChar = cleanedSQL[i + 1];
      
      // Track string boundaries
      if ((char === '"' || char === "'" || char === '`') && (i === 0 || cleanedSQL[i - 1] !== '\\')) {
        if (!inString) {
          inString = true;
          stringChar = char;
        } else if (char === stringChar) {
          inString = false;
          stringChar = '';
        }
      }
      
      if (!inString) {
        // Track parentheses depth
        if (char === '(') parenDepth++;
        if (char === ')') parenDepth--;
        
        // Only split on semicolon if we're at the top level (parenDepth === 0)
        if (char === ';' && parenDepth === 0) {
          const trimmed = currentStatement.trim();
          if (trimmed.length > 0) {
            statements.push(trimmed);
          }
          currentStatement = '';
          continue;
        }
      }
      
      currentStatement += char;
    }
    
    // Add the last statement if it doesn't end with semicolon
    const lastTrimmed = currentStatement.trim();
    if (lastTrimmed.length > 0) {
      statements.push(lastTrimmed);
    }
    
    // Execute each statement individually
    const createdTables = [];
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.length === 0) continue;
      
      // Extract table name if it's a CREATE TABLE statement
      const createTableMatch = statement.match(/CREATE TABLE (?:IF NOT EXISTS )?`?(\w+)`?/i);
      const tableName = createTableMatch ? createTableMatch[1] : null;
      
      try {
        await connection.query(statement + ';');
        if (tableName) {
          createdTables.push(tableName);
        }
      } catch (error) {
        // Ignore "table already exists" and "duplicate entry" errors
        if (error.message.includes('already exists') || 
            error.message.includes('Duplicate') ||
            error.message.includes('Duplicate entry')) {
          // Silently skip - table already exists
          if (tableName && !createdTables.includes(tableName)) {
            createdTables.push(tableName);
          }
        } else {
          console.log(`   ⚠️  Warning at statement ${i + 1}${tableName ? ` (${tableName} table)` : ''}: ${error.message}`);
          // Show first 150 chars of the statement for debugging
          const preview = statement.substring(0, 150).replace(/\s+/g, ' ').trim();
          console.log(`   Statement preview: ${preview}${statement.length > 150 ? '...' : ''}`);
        }
      }
    }

    console.log('✅ All tables created successfully!\n');

    // Check what tables were created
    const [tables] = await connection.query('SHOW TABLES');
    console.log('📊 Created tables:');
    tables.forEach(row => {
      console.log(`   - ${Object.values(row)[0]}`);
    });

    await connection.end();
    console.log('\n✅ Schema setup completed!');
    console.log('\n📋 Next step: Run "node add-100-products.js" to seed products');

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (connection) await connection.end();
    process.exit(1);
  }
}

runSchema();
