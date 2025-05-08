const { validationResult } = require('express-validator');

// Middleware to handle validation errors
exports.validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            errors: errors.array().map(error => ({
                field: error.param,
                message: error.msg
            }))
        });
    }

    next();
};

// Rate limiting middleware
exports.rateLimiter = (limit, timeWindow) => {
    const requestCounts = new Map();

    return (req, res, next) => {
        const ip = req.ip;
        const now = Date.now();

        // Initialize or clean up old entries
        if (!requestCounts.has(ip)) {
            requestCounts.set(ip, []);
        }

        const requests = requestCounts.get(ip);
        const recentRequests = requests.filter(time => now - time < timeWindow);

        // Update the requests list
        requestCounts.set(ip, [...recentRequests, now]);

        // Check if rate limit exceeded
        if (recentRequests.length >= limit) {
            return res.status(429).json({
                success: false,
                message: 'Too many requests, please try again later'
            });
        }

        next();
    };
};

// File size and type validation middleware
exports.fileValidator = (maxSize, allowedTypes) => {
    return (req, res, next) => {
        if (!req.file) {
            return next();
        }

        // Check file size
        if (req.file.size > maxSize) {
            return res.status(400).json({
                success: false,
                message: `File too large. Maximum size is ${maxSize / (1024 * 1024)}MB`
            });
        }

        // Check file type
        const fileType = req.file.mimetype;
        if (!allowedTypes.includes(fileType)) {
            return res.status(400).json({
                success: false,
                message: `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
            });
        }

        next();
    };
};
