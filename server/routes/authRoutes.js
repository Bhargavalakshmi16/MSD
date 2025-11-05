// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// @route   POST /api/auth/register
// @desc    Register users (Donor, Volunteer, Checker)
// @access  Public
router.post('/register', authController.registerUser);

// @route   POST /api/auth/login
// @desc    Authenticate user and get JWT token
// @access  Public
router.post('/login', authController.loginUser);

module.exports = router;