const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        required: true,
        enum: ['Donor', 'Volunteer', 'Food Quality Checker', 'Admin', 'Organization']
    },
    // Volunteer specific fields (volunteerPin removed)
    vehicleInfo: { type: String, required: function () { return this.role === 'Volunteer'; }, default: '' },
    badges: [{ type: String }],
    isVerified: { type: Boolean, default: true }
});

module.exports = mongoose.model('user', UserSchema);
