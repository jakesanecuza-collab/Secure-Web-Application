// Script to set up database with test accounts
// Run: node scripts/setup-database.js

require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function setupDatabase() {
  let connection;
  const dbName = process.env.DB_NAME || 'secure_web_app';
  
  try {
    // Connect without specifying database first (to create it)
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    console.log('Connected to MySQL server.');

    // Create database (use query instead of execute for DDL)
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`Database '${dbName}' created or already exists.`);

    // Close and reconnect to the specific database
    await connection.end();
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: dbName
    });
    
    console.log(`Connected to database '${dbName}'.`);

    // Create users table (use query for DDL statements)
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('Users table created or already exists.');

    // Generate password hashes
    console.log('\nGenerating password hashes...');
    const adminHash = await bcrypt.hash('Admin123!', 10);
    const userHash = await bcrypt.hash('User123!', 10);

    console.log('Admin hash:', adminHash);
    console.log('User hash:', userHash);

    // Insert or update test accounts
    await connection.execute(`
      INSERT INTO users (name, email, password_hash, role) VALUES
      ('Admin User', 'admin@example.com', ?, 'admin'),
      ('Regular User', 'user@example.com', ?, 'user')
      ON DUPLICATE KEY UPDATE 
        password_hash = VALUES(password_hash),
        name = VALUES(name),
        role = VALUES(role)
    `, [adminHash, userHash]);

    console.log('\n✅ Test accounts created/updated successfully!');
    console.log('\nTest Accounts:');
    console.log('Admin: admin@example.com / Admin123!');
    console.log('User: user@example.com / User123!');

  } catch (error) {
    console.error('❌ Error setting up database:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\nDatabase connection closed.');
    }
  }
}

setupDatabase();
