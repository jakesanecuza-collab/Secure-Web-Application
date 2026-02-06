# Quick Setup Guide

## Step-by-Step Setup

### 1. Install Node.js
- Download from https://nodejs.org/
- Verify: `node --version` and `npm --version`

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment
```bash
copy .env.example .env
```
Edit `.env` and set your database password if needed.

### 4. Create Database
- Open phpMyAdmin: http://localhost/phpmyadmin
- Click "SQL" tab
- Copy and paste the contents of `database/schema.sql`
- Click "Go"

### 5. Generate Password Hashes
```bash
node scripts/generate-hashes.js
```

This will output something like:
```
ADMIN:
  Password: Admin123!
  Hash: $2a$10$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

USER:
  Password: User123!
  Hash: $2a$10$yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy
```

### 6. Update Database with Real Hashes
- Go back to phpMyAdmin
- Select database `secure_web_app`
- Click "SQL" tab
- Run these UPDATE statements (replace with your generated hashes):

```sql
UPDATE users SET password_hash = '$2a$10$YOUR_ADMIN_HASH_HERE' WHERE email = 'admin@example.com';
UPDATE users SET password_hash = '$2a$10$YOUR_USER_HASH_HERE' WHERE email = 'user@example.com';
```

### 7. Start the Application
```bash
npm start
```

### 8. Test Login
- Open browser: http://localhost:3000
- Login with:
  - Email: `admin@example.com`
  - Password: `Admin123!`
- Check server console for OTP code
- Enter OTP to complete login

## Troubleshooting

**"npm is not recognized"**
- Node.js is not installed or not in PATH
- Reinstall Node.js and restart terminal

**Database connection error**
- Check MySQL is running in XAMPP Control Panel
- Verify database credentials in `.env`

**Port 3000 already in use**
- Change `PORT=3000` to another port in `.env` (e.g., `PORT=3001`)
