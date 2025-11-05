// controllers/authController.js
// NOTE: This code temporarily bypasses password hashing for project stability.
// You MUST restore bcrypt in a production environment.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');

exports.registerUser = async (req, res) => {
    const { name, email, password, role, vehicleInfo } = req.body;
    try {
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User already exists. Try logging in.' });

        // volunteerPin logic is entirely removed.

        // *** FIX: Store plaintext password for temporary testing ***
        user = new User({
            name,
            email,
            role,
            vehicleInfo,
            password: password // Storing plaintext temporarily
        });

        // BCRYPT HASHING LOGIC IS REMOVED

        try {
            await user.save();
        } catch (dbError) {
            console.error("DB/Mongoose NETWORK/SAVE ERROR:", dbError.message);
            // This error is crucial for debugging configuration flaws
            return res.status(500).json({ msg: `Database Connection Error: Could not save user. Details: ${dbError.message}` });
        }

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is missing! Check server/config/.env file.");
            return res.status(500).json({ msg: "Server configuration error: JWT secret not found." });
        }

        const payload = { user: { id: user.id, role: user.role } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
            if (err) {
                console.error("ERROR: JWT signing failed:", err.message);
                return res.status(500).json({ msg: "Internal server error during session creation." });
            }
            res.json({ token, role: user.role, name: user.name });
        });

    } catch (generalError) {
        console.error("UNEXPECTED GENERAL ERROR during registration:", generalError.message);
        res.status(500).json({ msg: `An unexpected system error occurred: ${generalError.message}` });
    }
};

exports.loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        // Explicitly select password field to ensure it is retrieved for comparison
        let user = await User.findOne({ email }).select('+password');
        if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });

        // *** FIX: Comparing plaintext password for temporary testing ***
        const isMatch = user.password === password; // Plaintext comparison

        if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

        const payload = { user: { id: user.id, role: user.role } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
            if (err) throw err;
            res.json({ token, role: user.role, name: user.name });
        });
    } catch (err) {
        console.error("Login Error:", err.message);
        res.status(500).json({ msg: `Server error during login: ${err.message}` });
    }
};