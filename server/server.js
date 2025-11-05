// server.js
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

// 1. Load environment variables FIRST and globally (CRITICAL FIX)
// This ensures CLOUDINARY_API_KEY and JWT_SECRET are available everywhere.
dotenv.config({ path: './config/.env' });

// Import Routes
const authRoutes = require('./routes/authRoutes');
const donationRoutes = require('./routes/donationRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Enables cross-origin requests from React
app.use(express.json()); // Allows parsing JSON body
app.use(express.urlencoded({ extended: true }));

// --- Database Connection (MongoDB) ---
const DB_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/feedforward_db';
mongoose.connect(DB_URI)
    .then(() => console.log('✅ MongoDB connected successfully.'))
    .catch(err => console.error('❌ MongoDB connection error:', err.message));

// --- Define API Routes ---
app.use('/api/auth', authRoutes); // /register, /login
app.use('/api/donations', donationRoutes); // /create, /inspection, /delivery
app.use('/api/admin', adminRoutes); // /areas, /storage, /badges

// Simple root check
app.get('/', (req, res) => {
    res.send('FeedForward API Running: OK');
});

// Start Server
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));