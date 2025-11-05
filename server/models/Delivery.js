// models/Delivery.js
const mongoose = require('mongoose');

const DeliverySchema = new mongoose.Schema({
    volunteerId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    donationId: { type: mongoose.Schema.Types.ObjectId, ref: 'donation', required: true, unique: true },
    pickupTime: { type: Date },
    dropoffTime: { type: Date },
    routeData: { type: Object }, // Stores Google Maps route details (steps, distance, duration)
    priorityArea: { type: String, required: true },
    status: {
        type: String,
        enum: ['Assigned', 'En Route Pickup', 'At Inspection Center', 'En Route Dropoff', 'Completed'],
        default: 'Assigned'
    },
    isComplete: { type: Boolean, default: false }
});

module.exports = mongoose.model('delivery', DeliverySchema);