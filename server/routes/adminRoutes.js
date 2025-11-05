// routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authAdmin } = require('../middleware/auth');

// All routes here require Admin role

// --- Area Management ---
// @route   POST /api/admin/areas/update
router.post('/areas/update', authAdmin, adminController.addOrUpdateArea);

// --- Analytics ---
// @route   GET /api/admin/analytics
router.get('/analytics', authAdmin, adminController.getAnalytics);

// --- Storage Management ---
// @route   POST /api/admin/storage/assign
router.post('/storage/assign', authAdmin, adminController.assignStoredFood);

// --- Badge Management ---
// @route   POST /api/admin/badges/assign
router.post('/badges/assign', authAdmin, adminController.assignBadge);

module.exports = router;