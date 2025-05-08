const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { validate } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

// Register new user
router.post(
    '/register',
    [
        body('email').isEmail().withMessage('Enter a valid email address'),
        body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
        body('firstName').notEmpty().withMessage('First name is required'),
        body('lastName').notEmpty().withMessage('Last name is required'),
    ],
    validate,
    authController.register
);

// Login user
router.post(
    '/login',
    [
        body('email').isEmail().withMessage('Enter a valid email address'),
        body('password').notEmpty().withMessage('Password is required'),
    ],
    validate,
    authController.login
);

// Google OAuth login
router.get('/google', authController.googleAuth);
router.get('/google/callback', authController.googleCallback);

// LinkedIn OAuth login
router.get('/linkedin', authController.linkedinAuth);
router.get('/linkedin/callback', authController.linkedinCallback);

// Verify email
router.get('/verify/:token', authController.verifyEmail);

// Request password reset
router.post(
    '/forgot-password',
    [
        body('email').isEmail().withMessage('Enter a valid email address'),
    ],
    validate,
    authController.forgotPassword
);

// Reset password
router.post(
    '/reset-password/:token',
    [
        body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
        body('confirmPassword').custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error('Passwords do not match');
            }
            return true;
        }),
    ],
    validate,
    authController.resetPassword
);

// Get current user profile
router.get('/me', authenticateToken, authController.getCurrentUser);

// Update user profile
router.put(
    '/profile',
    authenticateToken,
    [
        body('firstName').optional().notEmpty().withMessage('First name cannot be empty'),
        body('lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
        body('jobTitle').optional(),
        body('industry').optional(),
        body('yearsOfExperience').optional().isNumeric().withMessage('Years of experience must be a number'),
    ],
    validate,
    authController.updateProfile
);

// Change password
router.put(
    '/change-password',
    authenticateToken,
    [
        body('currentPassword').notEmpty().withMessage('Current password is required'),
        body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
        body('confirmPassword').custom((value, { req }) => {
            if (value !== req.body.newPassword) {
                throw new Error('Passwords do not match');
            }
            return true;
        }),
    ],
    validate,
    authController.changePassword
);

// Logout
router.post('/logout', authenticateToken, authController.logout);

// Refresh token
router.post('/refresh-token', authController.refreshToken);

module.exports = router;
