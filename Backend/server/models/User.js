const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { saltRounds } = require('../config/auth');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: function () {
            return !this.googleId && !this.linkedinId;
        }
    },
    firstName: {
        type: String,
        required: true,
        trim: true
    },
    lastName: {
        type: String,
        required: true,
        trim: true
    },
    profilePicture: String,
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    googleId: String,
    linkedinId: String,
    jobTitle: String,
    industry: String,
    yearsOfExperience: Number,
    preferredLanguage: {
        type: String,
        default: 'en'
    },
    skillLevels: {
        type: Map,
        of: String
    },
    englishProficiency: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced', 'native', 'unknown'],
        default: 'unknown'
    },
    lastActive: Date,
    isVerified: {
        type: Boolean,
        default: false
    },
    verificationToken: String,
    resetPasswordToken: String,
    resetPasswordExpires: Date,
    subscriptionTier: {
        type: String,
        enum: ['free', 'basic', 'premium'],
        default: 'free'
    },
    subscriptionExpiresAt: Date,
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Pre-save hook to hash password
userSchema.pre('save', async function (next) {
    const user = this;

    // Only hash the password if it's modified or new
    if (!user.isModified('password')) return next();

    try {
        // Hash password
        const hash = await bcrypt.hash(user.password, saltRounds);
        user.password = hash;
        next();
    } catch (error) {
        next(error);
    }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw error;
    }
};

// Virtual for user's full name
userSchema.virtual('fullName').get(function () {
    return `${this.firstName} ${this.lastName}`;
});

const User = mongoose.model('User', userSchema);

module.exports = User;
