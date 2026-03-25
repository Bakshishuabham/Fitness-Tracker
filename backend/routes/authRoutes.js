const express = require('express');
const passport = require('passport');
const router = express.Router();
const { registerUser } = require('../controllers/userController');
const bcrypt = require('bcryptjs'); 
const User = require('../models/User');
const { login } = require('../controllers/authController');

// @desc    Register user
// @route   POST /api/auth/register
router.post('/register', registerUser);

// @desc    Auth with Google
// @route   GET /api/auth/google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// @desc    Google auth callback
router.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: 'http://localhost:5173/login' }),
  (req, res) => {
    res.redirect('http://localhost:5173/dashboard');
  }
);

// @desc    Get current user status (RENAMED FROM /me TO /status)
// @route   GET /api/auth/status
router.get('/status', (req, res) => {
  if (req.isAuthenticated()) {
    res.status(200).json({
      isLoggedIn: true,
      user: req.user,
    });
  } else {
    res.status(200).json({ isLoggedIn: false });
  }
});

// @desc    Logout user
// @route   GET /api/auth/logout
router.get('/logout', (req, res) => {
  req.logout((err) => {
    if (err) return res.status(500).json({ message: "Logout failed" });
    // Important: For AJAX requests, send JSON. For browser links, redirect.
    res.status(200).json({ success: true });
  });
});

// @desc    Manual Login with Email/Password
router.post('/login', login);

module.exports = router;