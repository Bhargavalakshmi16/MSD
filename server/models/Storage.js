// models/Storage.js
const mongoose = require('mongoose');

const StorageSchema = new mongoose.Schema({
    donationId: { type: mongoose.Schema.Types.ObjectId, ref: 'donation', required: true },
    foodType: { type: String, required: true },
    quantity: { type: Number, required: true },
    storedAt: { type: Date, default: Date.now },
    expiryDate: { type: Date, required: true }, // Fridge life
    assignedTo: { type: String, default: 'Refrigerator' }, // Orphanage Name, Old-Age Home Name, or 'Refrigerator'
    isAssigned: { type: Boolean, default: false }
});

module.exports = mongoose.model('storage', StorageSchema);