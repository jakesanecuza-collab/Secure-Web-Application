# Secure Web Application

A secure web application built with **Node.js** and **Express.js**, featuring authentication, role-based access control (RBAC), OTP-based two-factor authentication (2FA), and comprehensive security measures.

## Framework & Version

- **Node.js**: v18+ (recommended)
- **Express.js**: v4.18.2
- **EJS**: v3.1.9 (templating engine)
- **MySQL2**: v3.6.5 (database driver)
- **bcryptjs**: v2.4.3 (password hashing)

## Features

### Core Security Features (MANDATORY)

✅ **Login + Registration**
- User registration with validation
- Secure login flow

✅ **Password Hashing**
- Uses `bcryptjs` with salt rounds (10)
- Passwords are never stored in plain text
- Location: `src/routes/auth.js` - Registration route (line ~50)

✅ **Role-Based Access Control (RBAC)**
- Two roles: `admin` and `user`
- Role checking middleware: `src/middleware/auth.js`
- Protected routes: `src/routes/protected.js`
- Admin-only route example: `/admin`

✅ **Protected Routes/Pages**
- Cannot access protected pages via URL directly when logged out
- Middleware: `ensureAuthenticated` in `src/middleware/auth.js`
- Applied to: `/dashboard`, `/admin` (and all routes in `src/routes/protected.js`)

✅ **Input Validation**
- Prevents SQL Injection: Parameterized queries using `mysql2/promise`
- Prevents XSS: Input sanitization with `express-validator` + EJS auto-escaping
- Validation rules: `src/routes/auth.js` (registration and login routes)

✅ **OTP / 2FA**
- Two-step authentication: Password → OTP verification
- 6-digit numeric OTP codes
- OTP expires after 5 minutes
- Location: `src/utils/otp.js` and `src/routes/auth.js`

### Additional Security Features

- **CSRF Protection**: Using `csurf` middleware
- **Security Headers**: Using `helmet` middleware
- **Session Security**: HTTP-only cookies, secure session management
- **Flash Messages**: User feedback for errors and successes

## Setup Steps

### Prerequisites

1. **Install Node.js**
   - Download from [nodejs.org](https://nodejs.org/)
   - Verify installation: `node --version` and `npm --version`

2. **Install MySQL/MariaDB**
   - XAMPP includes MySQL/MariaDB
   - Ensure MySQL service is running in XAMPP Control Panel

### Installation

1. **Navigate to project directory**
   ```bash
   cd "c:\xampp\htdocs\Secure Web Application"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env`:
     ```bash
     copy .env.example .env
     ```
   - Edit `.env` and update database credentials if needed:
     ```
     PORT=3000
     SESSION_SECRET=your_random_secret_key_here
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=
     DB_NAME=secure_web_app
     ```

4. **Create database**
   - Open phpMyAdmin (http://localhost/phpmyadmin)
   - Or use MySQL command line:
     ```bash
     mysql -u root -p
     ```
   - Run the SQL script:
     ```sql
     source database/schema.sql
     ```
   - Or copy-paste the contents of `database/schema.sql` into phpMyAdmin SQL tab

5. **Generate password hashes for test accounts**
   ```bash
   node scripts/generate-hashes.js
   ```
   - Copy the generated hashes
   - Update `database/schema.sql` with the real hashes (replace the placeholder hashes)
   - Re-run the INSERT statements in phpMyAdmin/MySQL

6. **Start the application**
   - **Important:** You must be in the project folder. If you see `ENOENT: no such file or directory, open 'package.json'`, you are in the wrong directory.
   ```bash
   cd "c:\xampp\htdocs\Secure Web Application"
   npm start
   ```
   - Or for development with auto-reload:
     ```bash
     npm run dev
     ```

7. **Access the application**
   - Open browser: http://localhost:3000

## Test Accounts

### Admin Account
- **Email**: `admin@example.com`
- **Password**: `Admin123!`
- **Role**: `admin`
- **Access**: Can access `/dashboard` and `/admin`

### User Account
- **Email**: `user@example.com`
- **Password**: `User123!`
- **Role**: `user`
- **Access**: Can access `/dashboard` only (cannot access `/admin`)

### OTP Codes
- After entering correct password, check the **server console** for the OTP code
- OTP codes are 6-digit numbers (e.g., `123456`)
- OTP expires after 5 minutes

## Project Structure

```
Secure Web Application/
├── src/
│   ├── app.js                 # Main Express application
│   ├── config/
│   │   └── db.js              # Database connection pool
│   ├── middleware/
│   │   └── auth.js            # Authentication & authorization middleware
│   ├── routes/
│   │   ├── auth.js            # Login, register, OTP routes
│   │   └── protected.js       # Protected routes (dashboard, admin)
│   └── utils/
│       └── otp.js             # OTP generation utilities
├── views/
│   ├── partials/
│   │   ├── header.ejs         # Header partial
│   │   └── footer.ejs         # Footer partial
│   ├── login.ejs              # Login page
│   ├── register.ejs           # Registration page
│   ├── verify-otp.ejs         # OTP verification page
│   ├── dashboard.ejs          # User dashboard
│   ├── admin.ejs              # Admin panel
│   ├── 403.ejs                # Forbidden page
│   └── 404.ejs                # Not found page
├── public/
│   └── css/
│       └── styles.css         # Application styles
├── database/
│   └── schema.sql             # Database schema
├── scripts/
│   └── generate-hashes.js     # Password hash generator
├── .env.example               # Environment variables template
├── package.json               # Node.js dependencies
└── README.md                  # This file
```

## Demo / Defense Points

### Where Password Hashing Happens
**Location**: `src/routes/auth.js` (Registration route, ~line 50)
```javascript
const salt = await bcrypt.genSalt(10);
const passwordHash = await bcrypt.hash(password, salt);
```
- Uses `bcryptjs` library
- Salt rounds: 10
- Never stores plain text passwords

### How Roles Are Checked
**Location**: `src/middleware/auth.js`
- Function: `ensureRole(role)`
- Checks: `req.session.user.role === role`
- Used in: `src/routes/protected.js` for `/admin` route

### How Routes Are Protected
**Location**: `src/middleware/auth.js`
- Function: `ensureAuthenticated`
- Checks: `req.session && req.session.user`
- Applied to: All routes in `src/routes/protected.js` via middleware in `src/app.js` (line 75)

### How Input Is Validated
**Location**: `src/routes/auth.js`
- Uses: `express-validator` library
- Registration: Name length, email format, password strength
- Login: Email format, password presence
- SQL Injection Prevention: Parameterized queries (`?` placeholders)
- XSS Prevention: `express-validator` sanitization + EJS auto-escaping (`<%= %>`)

### OTP / 2FA Flow
1. User enters email + password → Validated → Password checked with bcrypt
2. If correct → Generate 6-digit OTP → Store in session → Redirect to `/verify-otp`
3. User enters OTP → Validated → Check against session → If valid, log in
4. OTP expires after 5 minutes

## Security Best Practices Demonstrated

1. **Password Security**
   - Bcrypt hashing with salt
   - Password strength requirements (min 8 chars, 1 number, 1 uppercase)

2. **Session Security**
   - HTTP-only cookies
   - Session secret from environment variables
   - Session regeneration on login

3. **CSRF Protection**
   - CSRF tokens on all forms
   - Middleware: `csurf`

4. **Security Headers**
   - Helmet.js for security headers
   - Content Security Policy (CSP)

5. **Input Sanitization**
   - express-validator for validation and sanitization
   - EJS auto-escaping for XSS prevention

6. **SQL Injection Prevention**
   - Parameterized queries only
   - No string concatenation in SQL

## Troubleshooting

### "ENOENT: no such file or directory, open 'package.json'"
- **Cause:** You ran `npm start` from the wrong folder (e.g. your user folder `C:\Users\Armie Louise`).
- **Fix:** Open Command Prompt, go to the project folder, then run `npm start`:
  ```cmd
  cd "c:\xampp\htdocs\Secure Web Application"
  npm start
  ```
- **Tip:** Your prompt should show the project path before you run `npm start`.

### Database Connection Error
- Ensure MySQL is running in XAMPP
- Check `.env` file has correct database credentials
- Verify database `secure_web_app` exists

### Port Already in Use
- Change `PORT` in `.env` file
- Or stop other applications using port 3000

### OTP Not Showing
- Check server console (terminal) for OTP codes
- OTP is logged to console for demo purposes

### Cannot Access Protected Routes
- Ensure you are logged in
- Check session is working (cookies enabled)
- Verify middleware is applied correctly

## License

MIT

## Author

Created for Secure Web Application course project.
