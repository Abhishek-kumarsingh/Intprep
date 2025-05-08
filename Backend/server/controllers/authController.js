const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { jwtSecret, jwtExpiration, google, linkedin } = require('../config/auth');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const LinkedInStrategy = require('passport-linkedin-oauth2').Strategy;
const sendEmail = require('../utils/emailSender');
const logger = require('../utils/logger');

// Configure Passport strategies
passport.use(
    new GoogleStrategy({
        clientID: google.clientID,
        clientSecret: google.clientSecret,
        callbackURL: google.callbackURL
    },
        async (accessToken, refreshToken, profile, done) => {
            try {
                // Check if user already exists
                let user = await User.findOne({ googleId: profile.id });

                if (!user) {
                    // Create new user from Google profile
                    user = new User({
                        googleId: profile.id,
                        email: profile.emails[0].value,
                        firstName: profile.name.givenName,
                        lastName: profile.name.familyName,
                        profilePicture: profile.photos[0].value,
                        isVerified: true
                    });

                    await user.save();
                }

                return done(null, user);
            } catch (error) {
                return done(error, null);
            }
        })
);

passport.use(
    new LinkedInStrategy({
        clientID: linkedin.clientID,
        clientSecret: linkedin.clientSecret,
        callbackURL: linkedin.callbackURL,
        scope: ['r_emailaddress', 'r_liteprofile']
    },
        async (accessToken, refreshToken, profile, done) => {
            try {
                // Check if user already exists
                let user = await User.findOne({ linkedinId: profile.id });

                if (!user) {
                    // Create new user from LinkedIn profile
                    user = new User({
                        linkedinId: profile.id,
                        email: profile.emails[0].value,
                        firstName: profile.name.givenName,
                        lastName: profile.name.familyName,
                        profilePicture: profile.photos[0].value,
                        isVerified: true
                    });

                    await user.save();
                }

                return done(null, user);
            } catch (error) {
                return done(error, null);
            }
        })
);

// Generate JWT token
const generateToken = (user) => {
    return jwt.sign(
        { id: user._id, email: user.email, role: user.role },
        jwtSecret,
        { expiresIn: jwtExpiration }
    );
};

// Register new user
exports.register = async (req, res, next) => {
    try {
        const { email, password, firstName, lastName } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: 'Email already registered' });
        }

        // Generate verification token
        const verificationToken = crypto.randomBytes(32).toString('hex');

        // Create new user
        const user = new User({
            email,
            password,
            firstName,
            lastName,
            verificationToken
        });

        await user.save();

        // Send verification email
        const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;
        await sendEmail({
            to: email,
            subject: 'Verify Your Email',
            text: `Please verify your email by clicking this link: ${verificationUrl}`,
            html: `<p>Please verify your email by clicking this link: <a href="${verificationUrl}">Verify Email</a></p>`
        });

        res.status(201).json({
            message: 'User registered successfully. Please check your email to verify your account.'
        });
    } catch (error) {
        next(error);
    }
};

// Login user
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Check password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Check if email is verified
        if (!user.isVerified && process.env.REQUIRE_EMAIL_VERIFICATION === 'true') {
            return res.status(403).json({ message: 'Please verify your email before logging in' });
        }

        // Generate token
        const token = generateToken(user);

        // Update last active
        user.lastActive = Date.now();
        await user.save();

        res.status(200).json({
            token,
            user: {
                id: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                profilePicture: user.profilePicture,
                subscriptionTier: user.subscriptionTier
            }
        });
    } catch (error) {
        next(error);
    }
};

// Google OAuth login
exports.googleAuth = passport.authenticate('google', { scope: ['profile', 'email'] });

// Google OAuth callback
exports.googleCallback = (req, res, next) => {
    passport.authenticate('google', { session: false }, (err, user) => {
        if (err) return next(err);

        if (!user) {
            return res.redirect(`${process.env.FRONTEND_URL}/login?error=google_auth_failed`);
        }

        // Generate token
        const token = generateToken(user);

        // Redirect to frontend with token
        res.redirect(`${process.env.FRONTEND_URL}/oauth-callback?token=${token}`);
    })(req, res, next);
};

// LinkedIn OAuth login
exports.linkedinAuth = passport.authenticate('linkedin');

// LinkedIn OAuth callback
exports.linkedinCallback = (req, res, next) => {
    passport.authenticate('linkedin', { session: false }, (err, user) => {
        if (err) return next(err);

        if (!user) {
            return res.redirect(`${process.env.FRONTEND_URL}/login?error=linkedin_auth_failed`);
        }

        // Generate token
        const token = generateToken(user);

        // Redirect to frontend with token
        res.redirect(`${process.env.FRONTEND_URL}/oauth-callback?token=${token}`);
    })(req, res, next);
};

// Verify email
exports.verifyEmail = async (req, res, next) => {
    try {
        const { token } = req.params;

        // Find user by verification token
        const user = await User.findOne({ verificationToken: token });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired verification token' });
        }

        // Update user verification status
        user.isVerified = true;
        user.verificationToken = undefined;
        await user.save();

        res.status(200).json({ message: 'Email verified successfully' });
    } catch (error) {
        next(error);
    }
};

// Request password reset
exports.forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        // Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            // To prevent user enumeration, return success regardless
            return res.status(200).json({ message: 'If your email exists in our system, you will receive a password reset link' });
        }

        // Generate reset token
        const resetToken = crypto.randomBytes(32).toString('hex');

        // Set token and expiration on user document
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
        await user.save();

        // Send reset email
        const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
        await sendEmail({
            to: email,
            subject: 'Password Reset',
            text: `You requested a password reset. Please click this link to reset your password: ${resetUrl}`,
            html: `<p>You requested a password reset. Please click this link to reset your password: <a href="${resetUrl}">Reset Password</a></p>`
        });

        res.status(200).json({ message: 'If your email exists in our system, you will receive a password reset link' });
    } catch (error) {
        next(error);
    }
};

// Reset password
exports.resetPassword = async (req, res, next) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        // Find user by reset token and check expiration
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired reset token' });
        }

        // Update password and clear reset token
        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.status(200).json({ message: 'Password reset successful' });
    } catch (error) {
        next(error);
    }
};

// Get current user profile
exports.getCurrentUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id).select('-password -resetPasswordToken -resetPasswordExpires -verificationToken');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({ user });
    } catch (error) {
        next(error);
    }
};

// Update user profile
exports.updateProfile = async (req, res, next) => {
    try {
        const updates = {
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            jobTitle: req.body.jobTitle,
            industry: req.body.industry,
            yearsOfExperience: req.body.yearsOfExperience,
            preferredLanguage: req.body.preferredLanguage,
            updatedAt: Date.now()
        };

        // Filter out undefined fields
        Object.keys(updates).forEach(key => updates[key] === undefined && delete updates[key]);

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updates },
            { new: true, runValidators: true }
        ).select('-password -resetPasswordToken -resetPasswordExpires -verificationToken');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({ user });
    } catch (error) {
        next(error);
    }
};

// Change password
exports.changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        // Find user
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Verify current password
        const isPasswordValid = await user.comparePassword(currentPassword);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Current password is incorrect' });
        }

        // Update password
        user.password = newPassword;
        await user.save();

        res.status(200).json({ message: 'Password changed successfully' });
    } catch (error) {
        next(error);
    }
};

// Logout
exports.logout = (req, res) => {
    // JWT is stateless, so just return success on frontend logout
    res.status(200).json({ message: 'Logged out successfully' });
};

// Refresh token
exports.refreshToken = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(400).json({ message: 'Refresh token is required' });
        }

        // Verify refresh token
        jwt.verify(refreshToken, jwtSecret, async (err, decoded) => {
            if (err) {
                return res.status(401).json({ message: 'Invalid or expired refresh token' });
            }

            // Find user
            const user = await User.findById(decoded.id);

            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }

            // Generate new access token
            const token = generateToken(user);

            res.status(200).json({ token });
        });
    } catch (error) {
        next(error);
    }
};
