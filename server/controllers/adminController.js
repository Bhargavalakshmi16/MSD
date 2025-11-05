// controllers/adminController.js
const Area = require('../models/Area');
const Storage = require('../models/Storage');
const Donation = require('../models/Donation');
const Delivery = require('../models/Delivery');
const User = require('../models/User');

// --- Area Management ---
exports.addOrUpdateArea = async (req, res) => {
    const { areaName, longitude, latitude, beggarCount, handicappedCount } = req.body;

    try {
        const location = { type: 'Point', coordinates: [parseFloat(longitude), parseFloat(latitude)] };

        const area = await Area.findOneAndUpdate(
            { areaName },
            {
                location,
                $set: {
                    'population.beggarCount': beggarCount,
                    'population.handicappedCount': handicappedCount
                }
            },
            { upsert: true, new: true }
        );

        res.json({ msg: `Area ${areaName} updated/added successfully.`, area });
    } catch (err) {
        res.status(500).send('Server error during area management.');
    }
};

// --- Analytics ---
exports.getAnalytics = async (req, res) => {
    try {
        const totalDonations = await Donation.countDocuments();
        const approvedCount = await Donation.countDocuments({ status: 'Approved' });
        const rejectedCount = await Donation.countDocuments({ status: 'Rejected' });
        const deliveredCount = await Delivery.countDocuments({ isComplete: true });
        const totalFoodSavedKg = await Donation.aggregate([
            { $match: { status: 'Delivered' } },
            { $group: { _id: null, total: { $sum: '$quantity' } } }
        ]);

        res.json({
            totalDonations,
            approvedCount,
            rejectedCount,
            deliveredCount,
            totalFoodSavedKg: totalFoodSavedKg[0]?.total || 0,
            areas: await Area.find().select('areaName population lastServed')
        });
    } catch (err) {
        res.status(500).send('Server error fetching analytics.');
    }
};

// --- Storage Management (Leftovers) ---
exports.assignStoredFood = async (req, res) => {
    const { storageId, assignedTo } = req.body;

    try {
        const item = await Storage.findByIdAndUpdate(
            storageId,
            {
                assignedTo,
                isAssigned: true
            },
            { new: true }
        );

        if (!item) return res.status(404).json({ msg: 'Stored food item not found.' });
        res.json({ msg: `Food item ${storageId} successfully assigned to ${assignedTo}.`, item });
    } catch (err) {
        res.status(500).send('Server error during storage assignment.');
    }
};

// --- Donor Badge Management ---
exports.assignBadge = async (req, res) => {
    const { donorId, badgeLevel } = req.body;

    try {
        const user = await User.findById(donorId);
        if (!user || user.role !== 'Donor') return res.status(404).json({ msg: 'Donor not found.' });

        if (!user.badges.includes(badgeLevel)) {
            user.badges.push(badgeLevel);
            await user.save();
        }

        res.json({ msg: `Appreciation badge '${badgeLevel}' assigned to ${user.name}.` });
    } catch (err) {
        res.status(500).send('Server error during badge assignment.');
    }
};