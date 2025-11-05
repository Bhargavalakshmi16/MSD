// models/Area.js
const mongoose = require('mongoose');

const AreaSchema = new mongoose.Schema({
    areaName: { type: String, required: true, unique: true },
    location: { // Central point of the high-need area
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], required: true } // [longitude, latitude]
    },
    population: { // High-need population data
        beggarCount: { type: Number, default: 0 },
        handicappedCount: { type: Number, default: 0 },
        // orphanageBookings: [{ type: mongoose.Schema.Types.ObjectId, ref: 'storage' }] // (Optional: Add later)
    },
    lastServed: { type: Date, default: null } // Used for rotation/prioritization
});

AreaSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('area', AreaSchema);