import api from "./api";

const authService = {
    /**
     * Update user profile
     * @param {Object} userData Updated user data
     * @returns {Promise<Object>} Updated user data
     */
    updateProfile: async (userData) => {
        try {
            return await api.put('/auth/profile', userData);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Change user password
     * @param {string} currentPassword Current password
     * @param {string} newPassword New password
     * @returns {Promise<Object>} Password change confirmation
     */
    changePassword: async (currentPassword, newPassword) => {
        try {
            return await api.put('/auth/change-password', {
                currentPassword,
                newPassword,
            });
        } catch (error) {
            throw error;
        }
    },

    /**
     * Verify email address with token
     * @param {string} token Verification token
     * @returns {Promise<Object>} Verification confirmation
     */
    verifyEmail: async (token) => {
        try {
            return await api.post('/auth/verify-email', { token });
        } catch (error) {
            throw error;
        }
    },

    /**
     * Resend verification email
     * @param {string} email User's email
     * @returns {Promise<Object>} Confirmation
     */
    resendVerification: async (email) => {
        try {
            return await api.post('/auth/resend-verification', { email });
        } catch (error) {
            throw error;
        }
    },

    /**
     * Check if token is valid
     * @returns {Promise<boolean>} True if token is valid
     */
    validateToken: async () => {
        try {
            const response = await api.get('/auth/validate-token');
            return response.data.valid ?? false;  // <-- fix here
        } catch (error) {
            return false;
        }
    },

    /**
     * Get authentication token
     * @returns {string|null} Authentication token
     */
    getToken: () => {
        return localStorage.getItem('authToken');
    },
};

export { authService };
