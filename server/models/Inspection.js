// models/Inspection.js
const mongoose = require('mongoose');

const InspectionSchema = new mongoose.Schema({
    donationId: { type: mongoose.Schema.Types.ObjectId, ref: 'donation', required: true, unique: true },
    checkerId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    result: { type: String, enum: ['Approved', 'Rejected'], required: true },
    remarks: { type: String },
    inspectedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('inspection', InspectionSchema);