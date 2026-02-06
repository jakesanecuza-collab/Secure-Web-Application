const express = require('express');
const { ensureRole } = require('../middleware/auth');

const router = express.Router();

// GET /dashboard - accessible to any authenticated user
router.get('/dashboard', (req, res) => {
  res.render('dashboard');
});

// GET /admin - admin-only route
router.get('/admin', ensureRole('admin'), (req, res) => {
  res.render('admin');
});

module.exports = router;

