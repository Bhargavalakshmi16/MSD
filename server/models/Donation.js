// models/Donation.js
const mongoose = require('mongoose');

const DonationSchema = new mongoose.Schema({
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    foodType: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    expiryTime: { type: Date, required: true },
    images: [{ type: String }], // Cloudinary URLs
    location: { // GeoJSON Point for easy geospatial queries
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], required: true } // [longitude, latitude]
    },
    status: {
        type: String,
        enum: ['Pending Pickup', 'Picked Up', 'Awaiting Inspection', 'Approved', 'Rejected', 'Delivered', 'Stored'],
        default: 'Awaiting Inspection' // Default to inspection required
    },
    createdAt: { type: Date, default: Date.now },
});

DonationSchema.index({ location: '2dsphere' }); // Crucial for location search

module.exports = mongoose.model('donation', DonationSchema);