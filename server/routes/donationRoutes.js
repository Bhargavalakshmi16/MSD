// routes/donationRoutes.js
const express = require('express');
const router = express.Router();
const donationController = require('../controllers/donationController');
const { authDonor, authChecker, authVolunteer, authAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');

// --- Donor APIs ---
// @route   POST /api/donations/create
router.post(
    '/create',
    authDonor,
    upload.single('image'), // Handles image upload via Multer/Cloudinary
    donationController.createDonation
);

// --- Food Quality Checker APIs ---
// @route   GET /api/donations/inspection/list
router.get(
    '/inspection/list',
    authChecker,
    donationController.getPendingInspections
);

// @route   POST /api/donations/inspection/process
router.post(
    '/inspection/process',
    authChecker,
    donationController.processInspection
);

// --- Volunteer/Admin APIs ---
// @route   GET /api/donations/approved-list (List donations that passed check)
router.get('/approved-list', authVolunteer, donationController.getApprovedDonations);

// @route   POST /api/donations/delivery/assign (Triggered by Admin)
router.post('/delivery/assign', authAdmin, donationController.assignDelivery);

module.exports = router;