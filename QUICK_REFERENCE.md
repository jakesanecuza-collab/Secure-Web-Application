# Quick Reference Card for Demo

## 🔐 PASSWORD HASHING

**File:** `src/routes/auth.js`
- **Registration (Hash):** Lines **65-66**
  ```javascript
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  ```
- **Login (Verify):** Line **113**
  ```javascript
  const isMatch = await bcrypt.compare(password, user.password_hash);
  ```

**What to say:** "Passwords are hashed with bcrypt using 10 salt rounds. The plain password never touches the database."

---

## 👤 ROLE-BASED ACCESS CONTROL

**File:** `src/middleware/auth.js`
- **Role Check Function:** Lines **9-16**
  ```javascript
  function ensureRole(role) {
    return (req, res, next) => {
      if (req.session && req.session.user && req.session.user.role === role) {
        return next();
      }
      return res.status(403).render('403');
    };
  }
  ```

**File:** `src/routes/protected.js`
- **Applied to Route:** Line **12**
  ```javascript
  router.get('/admin', ensureRole('admin'), (req, res) => {
    res.render('admin');
  });
  ```

**What to say:** "The `ensureRole` middleware checks if the user's role matches the required role. If not, they get a 403 error."

**Demo:** Log in as `user@example.com`, try to access `/admin`, show 403 page.

---

## 🛡️ PROTECTED ROUTES

**File:** `src/middleware/auth.js`
- **Authentication Check:** Lines **1-7**
  ```javascript
  function ensureAuthenticated(req, res, next) {
    if (req.session && req.session.user) {
      return next();
    }
    req.flash('error_msg', 'Please log in to view that resource.');
    res.redirect('/login');
  }
  ```

**File:** `src/app.js`
- **Applied to Routes:** Line **75**
  ```javascript
  app.use('/', ensureAuthenticated, protectedRoutes);
  ```

**What to say:** "The `ensureAuthenticated` middleware checks if someone is logged in. If not, they're redirected to login."

**Demo:** Log out, try to access `/dashboard` directly, show redirect.

---

## ✅ INPUT VALIDATION

**File:** `src/routes/auth.js`
- **Registration Validation:** Lines **30-46**
  ```javascript
  body('name').trim().isLength({ min: 2, max: 100 }).escape(),
  body('email').trim().isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).matches(/[0-9]/).matches(/[A-Z]/),
  body('confirmPassword').custom((value, { req }) => value === req.body.password)
  ```
- **Validation Check:** Line **48**
  ```javascript
  const errors = validationResult(req);
  ```

**What to say:** "We use express-validator to validate all input. Invalid data never reaches our database code."

**Demo:** Try registering with invalid data (short password, invalid email), show error messages.

---

## 🚫 SQL INJECTION PREVENTION

**File:** `src/routes/auth.js`
- **Example Query:** Line **11**
  ```javascript
  await pool.execute('SELECT ... WHERE email = ?', [email]);
  ```
- **Other Examples:** Lines **16-18**, **190-192**

**What to say:** "All database queries use parameterized queries with `?` placeholders. User input is never concatenated into SQL strings."

**Key Point:** Show that every query uses `?` and an array of values, never string concatenation.

---

## 🛡️ XSS PREVENTION

**File:** `src/routes/auth.js`
- **Input Escaping:** Line **34**
  ```javascript
  body('name').escape()
  ```

**File:** `src/app.js`
- **CSP Headers:** Lines **19-30**
  ```javascript
  helmet({
    contentSecurityPolicy: {
      directives: {
        "script-src": ["'self'"]
      }
    }
  })
  ```

**EJS Templates:**
- `<%= %>` automatically escapes output

**What to say:** "We prevent XSS in three ways: input sanitization with `.escape()`, output escaping in EJS templates, and Content Security Policy headers."

---

## 📋 TEST ACCOUNTS

- **Admin:** `admin@example.com` / `Admin123!`
- **User:** `user@example.com` / `User123!`

**OTP Code:** Check server console after logging in with password.

---

## 🎯 DEMO FLOW

1. **Show Registration** → Point to password hashing (lines 65-66)
2. **Show Login** → Point to password verification (line 113)
3. **Show OTP** → Explain 2FA flow
4. **Try Protected Route** → Log out, try `/dashboard`, show redirect
5. **Try Admin Route** → Log in as user, try `/admin`, show 403
6. **Show Validation** → Try invalid input, show errors
7. **Show SQL Safety** → Point to all `?` placeholders
8. **Show XSS Prevention** → Point to `.escape()` and CSP headers

---

## 💡 KEY PHRASES

- "This prevents [attack] by [method]"
- "User input is never directly [used in dangerous way]"
- "The middleware intercepts requests before [action]"
- "We use [library/method] to [security benefit]"

---

**Remember:** Point to specific line numbers, explain what the code does, then demo it!
