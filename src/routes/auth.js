const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const pool = require('../config/db');
const { generateOtp, getOtpExpiry, isOtpExpired } = require('../utils/otp');

const router = express.Router();

// Helpers
async function findUserByEmail(email) {
  const [rows] = await pool.execute('SELECT id, name, email, password_hash, role FROM users WHERE email = ?', [email]);
  return rows[0];
}

async function createUser({ name, email, passwordHash, role }) {
  await pool.execute(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [name, email, passwordHash, role]
  );
}

// GET /register
router.get('/register', (req, res) => {
  res.render('register', { old: {} });
});

// POST /register
router.post(
  '/register',
  [
    body('name')
      .trim()
      .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters.')
      .escape(),
    body('email')
      .trim()
      .isEmail().withMessage('Please enter a valid email address.')
      .normalizeEmail(),
    body('password')
      .isLength({ min: 8 }).withMessage('Password must be at least 8 characters.')
      .matches(/[0-9]/).withMessage('Password must contain at least one number.')
      .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter.'),
    body('confirmPassword')
      .custom((value, { req }) => value === req.body.password)
      .withMessage('Passwords do not match.')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    const { name, email, password } = req.body;

    if (!errors.isEmpty()) {
      return res.status(400).render('register', {
        errors: errors.array(),
        old: { name, email }
      });
    }

    try {
      const existing = await findUserByEmail(email);
      if (existing) {
        req.flash('error_msg', 'Email is already registered.');
        return res.redirect('/register');
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      // Default role is "user". Admins are usually seeded manually.
      await createUser({ name, email, passwordHash, role: 'user' });

      req.flash('success_msg', 'Registration successful. You can now log in.');
      res.redirect('/login');
    } catch (err) {
      console.error('Error during registration:', err);
      res.status(500).send('Something went wrong.');
    }
  }
);

// GET /login
router.get('/login', (req, res) => {
  res.render('login');
});

// POST /login (step 1: password)
router.post(
  '/login',
  [
    body('email')
      .trim()
      .isEmail().withMessage('Please enter a valid email.')
      .normalizeEmail(),
    body('password')
      .notEmpty().withMessage('Password is required.')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    const { email, password } = req.body;

    if (!errors.isEmpty()) {
      return res.status(400).render('login', {
        errors: errors.array()
      });
    }

    try {
      const user = await findUserByEmail(email);
      if (!user) {
        req.flash('error_msg', 'Invalid credentials.');
        return res.redirect('/login');
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        req.flash('error_msg', 'Invalid credentials.');
        return res.redirect('/login');
      }

      // At this point, password is correct. Start OTP/2FA step.
      const otp = generateOtp();
      const otpExpiresAt = getOtpExpiry(5);

      // Store OTP in session (for demo). In production, consider sending via email/SMS.
      req.session.otp = {
        code: otp,
        userId: user.id,
        expiresAt: otpExpiresAt
      };

      console.log(`OTP for user ${user.email}: ${otp} (expires at ${otpExpiresAt.toISOString()})`);

      req.flash('success_msg', 'Password correct. Enter the OTP code sent to you.');
      res.redirect('/verify-otp');
    } catch (err) {
      console.error('Error during login:', err);
      console.error('Error details:', err.message);
      console.error('Error stack:', err.stack);
      req.flash('error_msg', `Login error: ${err.message}`);
      res.redirect('/login');
    }
  }
);

// GET /verify-otp
router.get('/verify-otp', (req, res) => {
  if (!req.session.otp) {
    return res.redirect('/login');
  }
  res.render('verify-otp');
});

// POST /verify-otp (step 2: OTP)
router.post(
  '/verify-otp',
  [
    body('otp')
      .trim()
      .isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits.')
      .isNumeric().withMessage('OTP must be numeric.')
  ],
  async (req, res) => {
    const errors = validationResult(req);

    if (!req.session.otp) {
      req.flash('error_msg', 'OTP session expired. Please log in again.');
      return res.redirect('/login');
    }

    if (!errors.isEmpty()) {
      return res.status(400).render('verify-otp', {
        errors: errors.array()
      });
    }

    const { otp } = req.body;
    const { code, userId, expiresAt } = req.session.otp;

    if (isOtpExpired(expiresAt)) {
      req.session.otp = null;
      req.flash('error_msg', 'OTP has expired. Please log in again.');
      return res.redirect('/login');
    }

    if (otp !== code) {
      req.flash('error_msg', 'Invalid OTP. Please try again.');
      return res.redirect('/verify-otp');
    }

    try {
      const [rows] = await pool.execute(
        'SELECT id, name, email, role FROM users WHERE id = ?',
        [userId]
      );
      const user = rows[0];
      if (!user) {
        req.session.otp = null;
        req.flash('error_msg', 'User not found. Please log in again.');
        return res.redirect('/login');
      }

      // OTP valid: log user in
      req.session.user = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      };

      req.session.otp = null;
      req.flash('success_msg', 'Successfully logged in.');
      res.redirect('/dashboard');
    } catch (err) {
      console.error('Error verifying OTP:', err);
      res.status(500).send('Something went wrong.');
    }
  }
);

// GET /logout
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

// Home redirect
router.get('/', (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }
  res.redirect('/login');
});

module.exports = router;

