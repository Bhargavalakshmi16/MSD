// controllers/donationController.js
const Donation = require('../models/Donation');
const Inspection = require('../models/Inspection');
const Delivery = require('../models/Delivery');
const Area = require('../models/Area');
const DeliveryService = require('./deliveryService');
const mongoose = require('mongoose');

// --- Donor Action: Post a Donation ---
exports.createDonation = async (req, res) => {
    // req.user is provided by auth middleware
    const { foodType, quantity, expiryTime, location } = req.body;

    // Check if req.file exists and if it has a path (Cloudinary URL)
    const imageUrl = req.file?.path;

    if (!imageUrl) {
        // This log helps identify if Multer/Cloudinary setup is failing
        console.error("DONATION ERROR: Image upload failed. Check Cloudinary credentials or Multer setup.");
        return res.status(500).json({ msg: 'Image upload failed on the server. Check backend configuration.' });
    }

    try {
        // location comes in as a string and must be parsed back to JSON
        const parsedLocation = JSON.parse(location);

        // NOTE: Status is set to 'Awaiting Inspection' immediately upon creation
        const newDonation = new Donation({
            donorId: req.user.id,
            foodType,
            quantity,
            expiryTime: new Date(expiryTime),
            images: [imageUrl],
            location: {
                type: 'Point',
                coordinates: parsedLocation.coordinates
            },
            status: 'Awaiting Inspection'
        });
        const donation = await newDonation.save();

        // TODO: Implement notification logic here (e.g., notify Checker/Admin)

        res.status(201).json({
            msg: 'Donation created and sent for inspection.',
            donationId: donation._id,
            imageUrl: imageUrl
        });
    } catch (err) {
        console.error("DB ERROR during donation creation:", err.message);
        res.status(500).json({ msg: `Database error during donation creation: ${err.message}` });
    }
};


// --- Checker Actions: Get Pending Inspections ---
exports.getPendingInspections = async (req, res) => {
    try {
        const pendingDonations = await Donation.find({ status: 'Awaiting Inspection' })
            .select('foodType quantity expiryTime images location createdAt')
            .populate('donorId', 'name');
        res.json(pendingDonations);
    } catch (err) {
        res.status(500).json({ msg: `Server error fetching pending inspections: ${err.message}` });
    }
};

// --- Checker Actions: Approve or Reject Donation ---
exports.processInspection = async (req, res) => {
    const { donationId, result, remarks } = req.body;
    if (!['Approved', 'Rejected'].includes(result)) {
        return res.status(400).json({ msg: 'Invalid inspection result.' });
    }

    try {
        // 1. Check if inspection already exists
        const existingInspection = await Inspection.findOne({ donationId });
        if (existingInspection) {
            return res.status(400).json({ msg: 'Donation has already been inspected.' });
        }

        // 2. Create Inspection record
        const newInspection = new Inspection({
            donationId,
            checkerId: req.user.id,
            result,
            remarks
        });
        await newInspection.save();

        // 3. Update the Donation status
        const newStatus = result === 'Approved' ? 'Approved' : 'Rejected';
        await Donation.findByIdAndUpdate(donationId, { status: newStatus });

        // TODO: Notification logic (notify Admin and Donor)

        res.json({
            msg: `Donation ${donationId} successfully marked as **${newStatus}**. Admin notified for dispatch.`,
            newStatus
        });
    } catch (err) {
        console.error("INSPECTION ERROR:", err.message);
        res.status(500).json({ msg: `Server error during inspection process: ${err.message}` });
    }
};


// --- Volunteer Action: Get Approved Donations (for Admin assignment view) ---
exports.getApprovedDonations = async (req, res) => {
    try {
        const approvedDonations = await Donation.find({ status: 'Approved' })
            .select('foodType quantity location donorId');

        res.json(approvedDonations);
    } catch (err) {
        res.status(500).json({ msg: `Server error fetching approved list: ${err.message}` });
    }
};


// --- Admin Action: Assign Delivery (The core business logic using Maps) ---
exports.assignDelivery = async (req, res) => {
    const { donationId, volunteerId } = req.body;

    try {
        // 1. Check Donation status
        const donation = await Donation.findById(donationId).select('location');
        if (!donation || donation.status !== 'Approved') {
            return res.status(404).json({ msg: 'Donation not found or not approved by checker.' });
        }

        // 2. Determine Highest Priority Destination (Prioritization: Least served > most needy)
        const targetArea = await Area.findOne()
            .sort({
                lastServed: 1, // Prioritize oldest service date
                'population.beggarCount': -1, // Then highest beggar count
                'population.handicappedCount': -1 // Then highest handicapped count
            });

        if (!targetArea) {
            return res.status(404).json({ msg: 'No high-need areas defined by Admin.' });
        }

        const destinationLocation = targetArea.location.coordinates; // [lon, lat]

        // 3. Define Pickup Location (Inspection Center)
        const inspectionCenterLocation = [77.2090, 28.6139]; // Mock coordinates for inspection center [lon, lat]

        // 4. Calculate Shortest Route using Google Maps
        // NOTE: This will only work if GOOGLE_MAPS_API_KEY is valid.
        const routeData = await DeliveryService.getShortestRoute(inspectionCenterLocation, destinationLocation);

        if (routeData.duration === 'Error') {
            return res.status(500).json({ msg: 'Failed to calculate route via Google Maps API. Check API Key/Network.' });
        }

        // 5. Create Delivery Record
        const newDelivery = new Delivery({
            volunteerId,
            donationId,
            priorityArea: targetArea.areaName,
            routeData, // Stores distance, duration, polyline
            status: 'Assigned'
        });
        await newDelivery.save();

        // 6. Update Statuses
        await Donation.findByIdAndUpdate(donationId, { status: 'Picked Up' });
        await Area.findByIdAndUpdate(targetArea._id, { lastServed: Date.now() });

        // TODO: Notification logic (notify the assigned Volunteer with route data)

        res.json({
            msg: 'Delivery assigned successfully and route calculated.',
            deliveryId: newDelivery._id,
            route: routeData
        });

    } catch (err) {
        console.error("ASSIGNMENT ERROR:", err.message);
        res.status(500).json({ msg: `Server error during delivery assignment: ${err.message}` });
    }
};