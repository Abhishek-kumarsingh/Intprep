const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/auth');
const User = require('../models/User');
const logger = require('../utils/logger');

// Middleware to authenticate JWT token
exports.authenticateToken = async (req, res, next) => {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({ message: 'Access token required' });
        }

        // Verify token
        jwt.verify(token, jwtSecret, async (err, decoded) => {
            if (err) {
                return res.status(403).json({ message: 'Invalid or expired token' });
            }

            // Check if user exists
            const user = await User.findById(decoded.id);

            if (!user) {
                return res.status(403).json({ message: 'User not found' });
            }

            // Attach user to request object
            req.user = user;
            next();
        });
    } catch (error) {
        logger.error('Authentication error:', error);
        return res.status(500).json({ message: 'Authentication error' });
    }
};

// Middleware to check admin role
exports.requireAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin privileges required' });
    }
    next();
};

// Middleware to check verified user
exports.requireVerified = (req, res, next) => {
    if (!req.user.isVerified) {
        return res.status(403).json({ message: 'Email verification required' });
    }
    next();
};

// Middleware to check premium subscription
exports.requirePremium = (req, res, next) => {
    if (req.user.subscriptionTier !== 'premium') {
        return res.status(403).json({ message: 'Premium subscription required' });
    }

    // Check if subscription is expired
    if (req.user.subscriptionExpiresAt && new Date() > new Date(req.user.subscriptionExpiresAt)) {
        return res.status(403).json({ message: 'Subscription expired' });
    }

    next();
};
