-- Secure Web Application Database Schema
-- Run this script in your MySQL/MariaDB database

CREATE DATABASE IF NOT EXISTS secure_web_app;
USE secure_web_app;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert test accounts
-- Admin account: admin@example.com / Admin123!
-- User account: user@example.com / User123!

INSERT INTO users (name, email, password_hash, role) VALUES
('Admin User', 'admin@example.com', '$2a$10$rK8Q8Q8Q8Q8Q8Q8Q8Q8Q8O8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q', 'admin'),
('Regular User', 'user@example.com', '$2a$10$rK8Q8Q8Q8Q8Q8Q8Q8Q8Q8O8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q', 'user')
ON DUPLICATE KEY UPDATE name=name;

-- Note: The password hashes above are placeholders.
-- You need to generate real bcrypt hashes for:
-- Admin: Admin123!
-- User: User123!
-- Use: node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('Admin123!', 10).then(h => console.log(h));"
