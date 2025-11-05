// middleware/auth.js
const jwt = require('jsonwebtoken');

const auth = (requiredRole) => (req, res, next) => {
    // 1. Get token from header
    const token = req.header('x-auth-token');
    if (!token) {
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    try {
        // 2. Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded.user; // Contains { id, role }

        // 3. Check Role-Based Access Control (RBAC)
        if (requiredRole && req.user.role !== requiredRole) {
            return res.status(403).json({ msg: `Access denied. Requires ${requiredRole} role.` });
        }

        next();
    } catch (e) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};

// Export specific middleware for routes
module.exports = {
    authDonor: auth('Donor'),
    authVolunteer: auth('Volunteer'),
    authChecker: auth('Food Quality Checker'),
    authAdmin: auth('Admin'),
    authAny: auth(),
};