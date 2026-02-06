# Demo Defense Guide - Step-by-Step Code Explanation

This guide explains **exactly where and how** each security feature is implemented in the code. Use this for your presentation and defense.

---

## 📋 TABLE OF CONTENTS

1. [Password Hashing](#1-password-hashing)
2. [Role-Based Access Control (RBAC)](#2-role-based-access-control-rbac)
3. [Protected Routes](#3-protected-routes)
4. [Input Validation](#4-input-validation)
5. [SQL Injection Prevention](#5-sql-injection-prevention)
6. [XSS Prevention](#6-xss-prevention)

---

## 1. PASSWORD HASHING

### **Where it happens:** `src/routes/auth.js`

### **Step-by-Step Process:**

#### **A. Registration (Creating Password Hash)**

**Location:** `src/routes/auth.js` - Lines **65-66**

```javascript
const salt = await bcrypt.genSalt(10);
const passwordHash = await bcrypt.hash(password, salt);
```

**Explanation:**
1. **Line 65:** `bcrypt.genSalt(10)` generates a random salt with 10 rounds
   - Salt = random data added to password before hashing
   - 10 rounds = how many times the algorithm runs (higher = more secure but slower)
   - This makes each hash unique, even for the same password

2. **Line 66:** `bcrypt.hash(password, salt)` creates the hash
   - Takes the plain text password + salt
   - Runs bcrypt algorithm 10 times
   - Returns a hash string like: `$2a$10$rK8Q8Q8Q8Q8Q8Q8Q8Q8Q8O8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q`

3. **Line 69:** Hash is stored in database (NOT the plain password)
   ```javascript
   await createUser({ name, email, passwordHash, role: 'user' });
   ```

**Demo Point:** Show line 65-66 and explain: "This is where we hash passwords. The plain password never touches the database."

---

#### **B. Login (Verifying Password)**

**Location:** `src/routes/auth.js` - Line **113**

```javascript
const isMatch = await bcrypt.compare(password, user.password_hash);
```

**Explanation:**
1. User enters plain password: `"Admin123!"`
2. We retrieve the hash from database: `user.password_hash`
3. `bcrypt.compare()` takes the plain password and the stored hash
4. It re-hashes the plain password with the same salt from the stored hash
5. Compares the two hashes
6. Returns `true` if they match, `false` if they don't

**Demo Point:** Show line 113 and explain: "We never decrypt passwords. We compare hashes. Even we don't know the original password."

---

## 2. ROLE-BASED ACCESS CONTROL (RBAC)

### **Where it happens:** `src/middleware/auth.js` and `src/routes/protected.js`

### **Step-by-Step Process:**

#### **A. How Roles Are Stored**

**Location:** `src/routes/auth.js` - Lines **202-207**

```javascript
req.session.user = {
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role  // ← Role stored here: 'admin' or 'user'
};
```

**Explanation:**
- After successful login, user's role is stored in session
- Role comes from database: `SELECT ... role FROM users WHERE id = ?`
- Role can be: `'admin'` or `'user'`

---

#### **B. How Roles Are Checked**

**Location:** `src/middleware/auth.js` - Lines **9-16**

```javascript
function ensureRole(role) {
  return (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === role) {
      return next();  // User has correct role, allow access
    }
    return res.status(403).render('403');  // Wrong role, deny access
  };
}
```

**Explanation:**
1. **Line 9:** `ensureRole(role)` is a function that returns middleware
   - Takes desired role as parameter (e.g., `'admin'`)

2. **Line 11:** Checks three conditions:
   - `req.session` exists (user is logged in)
   - `req.session.user` exists (user data is in session)
   - `req.session.user.role === role` (user's role matches required role)

3. **Line 12:** If all true → `next()` allows request to continue

4. **Line 14:** If false → Returns HTTP 403 (Forbidden) error page

**Demo Point:** Show this function and explain: "This checks if the user's role matches what's required. If not, they get a 403 error."

---

#### **C. How Roles Are Applied to Routes**

**Location:** `src/routes/protected.js` - Line **12**

```javascript
router.get('/admin', ensureRole('admin'), (req, res) => {
  res.render('admin');
});
```

**Explanation:**
1. Route: `/admin`
2. Middleware: `ensureRole('admin')` is placed BEFORE the route handler
3. Express runs middleware first:
   - If user role is `'admin'` → Middleware calls `next()` → Route handler runs
   - If user role is `'user'` → Middleware returns 403 → Route handler never runs

**Demo Point:** 
- Show this code
- Log in as regular user (`user@example.com`)
- Try to access `/admin` directly
- Show the 403 error page
- Explain: "Even though the route exists, the middleware blocks access based on role."

---

## 3. PROTECTED ROUTES

### **Where it happens:** `src/middleware/auth.js` and `src/app.js`

### **Step-by-Step Process:**

#### **A. Authentication Middleware**

**Location:** `src/middleware/auth.js` - Lines **1-7**

```javascript
function ensureAuthenticated(req, res, next) {
  if (req.session && req.session.user) {
    return next();  // User is logged in, allow access
  }
  req.flash('error_msg', 'Please log in to view that resource.');
  res.redirect('/login');  // Not logged in, redirect to login
}
```

**Explanation:**
1. **Line 2:** Checks if session exists AND user data exists in session
2. **Line 3:** If logged in → `next()` allows request to continue
3. **Line 5-6:** If not logged in → Flash error message and redirect to `/login`

**Demo Point:** Show this function and explain: "This checks if someone is logged in. If not, they can't access protected pages."

---

#### **B. How Routes Are Protected**

**Location:** `src/app.js` - Line **75**

```javascript
app.use('/', ensureAuthenticated, protectedRoutes);
```

**Explanation:**
1. **`protectedRoutes`** contains routes like `/dashboard` and `/admin`
2. **`ensureAuthenticated`** middleware is applied to ALL routes in `protectedRoutes`
3. Express processes middleware in order:
   - Request comes in → `ensureAuthenticated` runs first
   - If not logged in → Redirects to `/login` (route handler never runs)
   - If logged in → `next()` → Route handler runs

**What routes are protected?**
- `/dashboard` - Requires login
- `/admin` - Requires login + admin role

**Demo Point:**
- Show line 75 in `src/app.js`
- Log out
- Try to access `http://localhost:3000/dashboard` directly
- Show redirect to login page
- Explain: "The middleware intercepts the request before it reaches the route handler."

---

#### **C. Protected Route Example**

**Location:** `src/routes/protected.js` - Lines **7-9**

```javascript
router.get('/dashboard', (req, res) => {
  res.render('dashboard');
});
```

**Explanation:**
- This route handler looks simple, BUT...
- It's protected because of the middleware in `src/app.js` line 75
- The middleware runs FIRST, so the route handler only runs if user is authenticated

**Demo Point:** Show both files and explain: "The protection happens at the application level, not in each route."

---

## 4. INPUT VALIDATION

### **Where it happens:** `src/routes/auth.js` (using `express-validator`)

### **Step-by-Step Process:**

#### **A. Registration Validation**

**Location:** `src/routes/auth.js` - Lines **30-46**

```javascript
router.post(
  '/register',
  [
    body('name')
      .trim()                    // Remove whitespace
      .isLength({ min: 2, max: 100 })  // Check length
      .withMessage('Name must be between 2 and 100 characters.')
      .escape(),                 // Escape HTML characters
    body('email')
      .trim()
      .isEmail()                 // Validate email format
      .withMessage('Please enter a valid email address.')
      .normalizeEmail(),         // Normalize email (lowercase, etc.)
    body('password')
      .isLength({ min: 8 })      // Minimum 8 characters
      .withMessage('Password must be at least 8 characters.')
      .matches(/[0-9]/)          // Must contain a number
      .withMessage('Password must contain at least one number.')
      .matches(/[A-Z]/)          // Must contain uppercase letter
      .withMessage('Password must contain at least one uppercase letter.'),
    body('confirmPassword')
      .custom((value, { req }) => value === req.body.password)  // Custom check
      .withMessage('Passwords do not match.')
  ],
  async (req, res) => {
    const errors = validationResult(req);  // Get validation errors
    // ... rest of handler
  }
);
```

**Explanation:**

1. **Validation Chain:** Each `body('fieldName')` creates a validation chain
   - `.trim()` - Removes leading/trailing spaces
   - `.isLength()` - Checks string length
   - `.isEmail()` - Validates email format
   - `.matches(/regex/)` - Checks against regular expression
   - `.custom()` - Custom validation function
   - `.escape()` - Escapes HTML characters (prevents XSS)
   - `.normalizeEmail()` - Standardizes email format

2. **Line 48:** `validationResult(req)` collects all validation errors

3. **Line 51-56:** If errors exist, show them to user and don't process the request

**Demo Point:**
- Show the validation code
- Try registering with invalid data (short password, invalid email, etc.)
- Show error messages appearing
- Explain: "Each field is validated before it reaches our database code."

---

#### **B. Login Validation**

**Location:** `src/routes/auth.js` - Lines **88-95**

```javascript
router.post(
  '/login',
  [
    body('email')
      .trim()
      .isEmail()                 // Must be valid email format
      .withMessage('Please enter a valid email.')
      .normalizeEmail(),
    body('password')
      .notEmpty()                // Must not be empty
      .withMessage('Password is required.')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    // ... rest of handler
  }
);
```

**Explanation:**
- Similar to registration, but simpler validation
- Email must be valid format
- Password must not be empty
- Invalid input never reaches database query

**Demo Point:** Show this code and explain: "We validate input before processing, preventing bad data from entering our system."

---

#### **C. OTP Validation**

**Location:** `src/routes/auth.js` - Lines **156-160**

```javascript
body('otp')
  .trim()
  .isLength({ min: 6, max: 6 })  // Must be exactly 6 characters
  .withMessage('OTP must be 6 digits.')
  .isNumeric()                    // Must be numbers only
  .withMessage('OTP must be numeric.')
```

**Explanation:**
- OTP must be exactly 6 digits
- Must be numeric only (no letters)
- Prevents invalid OTP formats from being processed

---

## 5. SQL INJECTION PREVENTION

### **Where it happens:** `src/routes/auth.js` and `src/config/db.js`

### **Step-by-Step Process:**

#### **A. Parameterized Queries**

**Location:** `src/routes/auth.js` - Line **11**

```javascript
const [rows] = await pool.execute('SELECT id, name, email, password_hash, role FROM users WHERE email = ?', [email]);
```

**Explanation:**

1. **`?` placeholder:** Instead of putting user input directly in SQL:
   ```javascript
   // ❌ BAD - Vulnerable to SQL injection:
   `SELECT * FROM users WHERE email = '${email}'`
   
   // ✅ GOOD - Parameterized query:
   `SELECT * FROM users WHERE email = ?`, [email]
   ```

2. **How it works:**
   - `?` is a placeholder
   - `[email]` is an array of values to replace placeholders
   - MySQL driver escapes and sanitizes the value automatically
   - Even if `email = "admin@example.com' OR '1'='1"`, it's treated as a literal string, not SQL code

3. **Why it's safe:**
   - User input is NEVER concatenated into SQL string
   - Database driver handles escaping automatically
   - Prevents SQL injection attacks

**Demo Point:**
- Show line 11
- Explain: "The `?` placeholder means user input is never directly in the SQL string."
- Show other examples: Lines 16-18, 190-192
- Explain: "Every database query uses parameterized queries. This prevents SQL injection."

---

#### **B. All Database Queries Use Parameterized Queries**

**Examples:**

1. **Find user by email:** Line 11
   ```javascript
   await pool.execute('SELECT ... WHERE email = ?', [email])
   ```

2. **Create user:** Lines 16-18
   ```javascript
   await pool.execute('INSERT INTO users ... VALUES (?, ?, ?, ?)', [name, email, passwordHash, role])
   ```

3. **Get user by ID:** Lines 190-192
   ```javascript
   await pool.execute('SELECT ... WHERE id = ?', [userId])
   ```

**Demo Point:** Show all database queries and point out: "Every single query uses `?` placeholders. There's no string concatenation anywhere."

---

## 6. XSS PREVENTION

### **Where it happens:** Multiple locations

### **Step-by-Step Process:**

#### **A. Input Sanitization (Server-Side)**

**Location:** `src/routes/auth.js` - Lines **34, 38**

```javascript
body('name')
  .escape(),  // Escapes HTML characters: < becomes &lt;, > becomes &gt;
  
body('email')
  .normalizeEmail()  // Normalizes email format
```

**Explanation:**
- `.escape()` converts HTML characters to safe entities
- `<script>` becomes `&lt;script&gt;`
- Prevents malicious scripts from being stored

---

#### **B. Output Escaping (Template Engine)**

**Location:** EJS templates automatically escape output

**Example:** `views/dashboard.ejs`
```ejs
<p>Welcome, <strong><%= currentUser.name %></strong>!</p>
```

**Explanation:**
- `<%= %>` in EJS automatically escapes output
- If `currentUser.name = "<script>alert('XSS')</script>"`, it becomes:
  ```html
  <p>Welcome, <strong>&lt;script&gt;alert('XSS')&lt;/script&gt;</strong>!</p>
  ```
- Browser displays it as text, doesn't execute it as code

**Demo Point:**
- Show EJS template
- Explain: "The `<%= %>` syntax automatically escapes output, preventing XSS attacks."
- Show what happens if someone tries to inject a script

---

#### **C. Content Security Policy (CSP)**

**Location:** `src/app.js` - Lines **19-30**

```javascript
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        "default-src": ["'self'"],      // Only allow resources from same origin
        "style-src": ["'self'", "'unsafe-inline'"],  // Allow inline styles
        "script-src": ["'self'"],       // Only allow scripts from same origin
        "img-src": ["'self'", "data:"]  // Allow images from same origin or data URLs
      }
    }
  })
);
```

**Explanation:**
- CSP headers tell browser what resources are allowed
- `"script-src": ["'self']"` means only scripts from same origin can run
- Even if XSS code gets through, browser blocks it due to CSP

**Demo Point:** Show this code and explain: "This adds security headers that prevent browsers from executing malicious scripts."

---

## 🎯 DEMO CHECKLIST

### **Password Hashing:**
- [ ] Show `src/routes/auth.js` line 65-66 (hashing during registration)
- [ ] Show `src/routes/auth.js` line 113 (verification during login)
- [ ] Explain: "Passwords are hashed with bcrypt, never stored in plain text"

### **Role-Based Access:**
- [ ] Show `src/middleware/auth.js` line 9-16 (`ensureRole` function)
- [ ] Show `src/routes/protected.js` line 12 (how it's applied)
- [ ] Demo: Log in as regular user, try to access `/admin`, show 403 error
- [ ] Explain: "Middleware checks role before allowing access"

### **Protected Routes:**
- [ ] Show `src/middleware/auth.js` line 1-7 (`ensureAuthenticated` function)
- [ ] Show `src/app.js` line 75 (how it's applied)
- [ ] Demo: Log out, try to access `/dashboard` directly, show redirect
- [ ] Explain: "Middleware intercepts requests before route handlers run"

### **Input Validation:**
- [ ] Show `src/routes/auth.js` lines 30-46 (registration validation)
- [ ] Show `src/routes/auth.js` line 48 (`validationResult`)
- [ ] Demo: Try registering with invalid data, show error messages
- [ ] Explain: "express-validator validates all input before processing"

### **SQL Injection Prevention:**
- [ ] Show `src/routes/auth.js` line 11 (parameterized query example)
- [ ] Show other examples: lines 16-18, 190-192
- [ ] Explain: "All queries use `?` placeholders, never string concatenation"
- [ ] Explain: "User input is never directly in SQL strings"

### **XSS Prevention:**
- [ ] Show `src/routes/auth.js` line 34 (`.escape()`)
- [ ] Show EJS template example (`<%= %>` auto-escaping)
- [ ] Show `src/app.js` lines 19-30 (CSP headers)
- [ ] Explain: "Multiple layers: input sanitization, output escaping, CSP headers"

---

## 📝 KEY POINTS TO REMEMBER

1. **Password Hashing:** Lines 65-66 (hash), Line 113 (compare)
2. **Role Checking:** `src/middleware/auth.js` lines 9-16
3. **Route Protection:** `src/app.js` line 75, `src/middleware/auth.js` lines 1-7
4. **Input Validation:** `src/routes/auth.js` lines 30-46 (registration), 88-95 (login)
5. **SQL Injection:** All queries use `?` placeholders (lines 11, 16-18, 190-192)
6. **XSS Prevention:** `.escape()` (line 34), EJS auto-escaping, CSP headers (lines 19-30)

---

## 🎤 PRESENTATION TIPS

1. **Start with overview:** "Our app has 4 main security features..."
2. **Show code first:** Open the file, point to specific lines
3. **Explain what it does:** "This line does X to prevent Y"
4. **Demo it:** Actually show it working (or failing)
5. **Explain why:** "We do this because..."

**Example Script:**
> "Let me show you where password hashing happens. [Opens file] Here in `src/routes/auth.js` at lines 65-66, we use bcrypt to hash passwords. [Points to code] This line generates a salt, and this line creates the hash. The plain password never touches the database. [Shows database] As you can see, we only store the hash. [Opens login code] When logging in, we use `bcrypt.compare` to verify passwords without ever decrypting them."

---

Good luck with your demo! 🚀
