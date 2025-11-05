// server/middleware/upload.js
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;
// dotenv import is REMOVED here because it's now handled centrally in server.js

// 1. Check for Cloudinary keys immediately (CRITICAL)
if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    console.error("CRITICAL ERROR: Cloudinary API keys are missing or incomplete. Donations will FAIL. Check your server/config/.env file.");
    // NOTE: The crash is prevented here, but the app relies on the user filling the .env
}

// 2. Initialize Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// 3. Configure Multer to use Cloudinary Storage
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'feedforward_donations',
        format: async (req, file) => 'jpeg',
        public_id: (req, file) => `${Date.now()}-${file.originalname.split('.')[0]}`,
    },
});

// 4. Create the final multer upload middleware
const upload = multer({ storage: storage });

module.exports = upload;