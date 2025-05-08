module.exports = {
    // Secret key for JWT signing
    jwtSecret: process.env.JWT_SECRET || 'your_jwt_secret_key',

    // JWT token expiration time
    jwtExpiration: process.env.JWT_EXPIRATION || '7d',

    // Password hash rounds for bcrypt
    saltRounds: 10,

    // Google OAuth settings
    google: {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback'
    },

    // Optional: LinkedIn OAuth settings
    linkedin: {
        clientID: process.env.LINKEDIN_CLIENT_ID,
        clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
        callbackURL: process.env.LINKEDIN_CALLBACK_URL || 'http://localhost:5000/api/auth/linkedin/callback'
    }
};
