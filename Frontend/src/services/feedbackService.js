/**
 * Feedback Service
 * Handles interview feedback and learning path generation operations
 */

import api from './api';

const feedbackService = {
    /**
     * Get feedback by interview ID
     * @param {string} interviewId Interview ID
     * @returns {Promise<Object>} Feedback data
     */
    getFeedbackByInterviewId: async (interviewId) => {
        try {
            return await api.get(`/feedback/interview/${interviewId}`);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get feedback by ID
     * @param {string} feedbackId Feedback ID
     * @returns {Promise<Object>} Feedback data
     */
    getFeedback: async (feedbackId) => {
        try {
            return await api.get(`/feedback/${feedbackId}`);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get all feedback for a user
     * @param {string} userId User ID
     * @returns {Promise<Array>} List of user's feedback
     */
    getUserFeedback: async (userId) => {
        try {
            return await api.get('/feedback', { userId });
        } catch (error) {
            throw error;
        }
    },

    /**
     * Generate a learning path based on feedback
     * @param {string} feedbackId Feedback ID
     * @returns {Promise<Object>} Learning path data
     */
    generateLearningPath: async (feedbackId) => {
        try {
            return await api.post(`/feedback/${feedbackId}/learning-path`);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get learning path by ID
     * @param {string} pathId Learning path ID
     * @returns {Promise<Object>} Learning path data
     */
    getLearningPath: async (pathId) => {
        try {
            return await api.get(`/learning-paths/${pathId}`);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get learning path for feedback
     * @param {string} feedbackId Feedback ID
     * @returns {Promise<Object>} Learning path data
     */
    getLearningPathByFeedback: async (feedbackId) => {
        try {
            return await api.get(`/feedback/${feedbackId}/learning-path`);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Update learning path progress
     * @param {string} pathId Learning path ID
     * @param {Object} progressData Progress update data
     * @returns {Promise<Object>} Updated learning path
     */
    updateLearningPathProgress: async (pathId, progressData) => {
        try {
            return await api.put(`/learning-paths/${pathId}/progress`, progressData);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Mark learning path activity as completed
     * @param {string} pathId Learning path ID
     * @param {string} activityId Activity ID
     * @returns {Promise<Object>} Updated activity
     */
    completeActivity: async (pathId, activityId) => {
        try {
            return await api.put(`/learning-paths/${pathId}/activities/${activityId}/complete`);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Schedule a follow-up interview
     * @param {string} feedbackId Feedback ID
     * @param {Date} scheduledDate Date to schedule follow-up
     * @returns {Promise<Object>} Scheduled interview data
     */
    scheduleFollowUp: async (feedbackId, scheduledDate) => {
        try {
            return await api.post(`/feedback/${feedbackId}/follow-up`, {
                scheduledDate
            });
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get personalized improvement resources
     * @param {string} feedbackId Feedback ID
     * @param {string} category Resource category (technical, communication, english)
     * @returns {Promise<Array>} List of resources
     */
    getImprovementResources: async (feedbackId, category) => {
        try {
            return await api.get(`/feedback/${feedbackId}/resources`, { category });
        } catch (error) {
            throw error;
        }
    },

    /**
     * Compare feedback across multiple interviews
     * @param {Array} interviewIds Array of interview IDs to compare
     * @returns {Promise<Object>} Comparison data
     */
    compareFeedback: async (interviewIds) => {
        try {
            return await api.post('/feedback/compare', { interviewIds });
        } catch (error) {
            throw error;
        }
    },

    /**
     * Track progress over time
     * @param {string} userId User ID
     * @returns {Promise<Object>} Progress tracking data
     */
    trackProgressOverTime: async (userId) => {
        try {
            return await api.get(`/users/${userId}/progress`);
        } catch (error) {
            throw error;
        }
    }
};

export { feedbackService };