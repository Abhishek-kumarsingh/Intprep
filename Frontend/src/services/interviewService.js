/**
 * Interview Service
 * Handles interview operations including creation, management, and data retrieval
 */

import api from './api';

const interviewService = {
    /**
     * Create a new interview session
     * @param {Object} interviewData Interview configuration data
     * @returns {Promise<Object>} Created interview data
     */
    createInterview: async (interviewData) => {
        try {
            return await api.post('/interviews', interviewData);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get interview by ID
     * @param {string} interviewId Interview ID
     * @returns {Promise<Object>} Interview data
     */
    getInterview: async (interviewId) => {
        try {
            return await api.get(`/interviews/${interviewId}`);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get all interviews for a user
     * @param {string} userId User ID
     * @returns {Promise<Array>} List of interviews
     */
    getUserInterviews: async (userId) => {
        try {
            return await api.get('/interviews', { userId });
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get next question in an interview
     * @param {string} interviewId Interview ID
     * @returns {Promise<Object>} Question data
     */
    getNextQuestion: async (interviewId) => {
        try {
            return await api.get(`/interviews/${interviewId}/next-question`);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Submit response to a question
     * @param {string} interviewId Interview ID
     * @param {string} questionId Question ID
     * @param {string} response User's response
     * @returns {Promise<Object>} Response data
     */
    submitResponse: async (interviewId, questionId, response) => {
        try {
            return await api.post(`/interviews/${interviewId}/responses`, {
                questionId,
                response
            });
        } catch (error) {
            throw error;
        }
    },

    /**
     * Complete an interview session
     * @param {string} interviewId Interview ID
     * @returns {Promise<Object>} Updated interview data
     */
    completeInterview: async (interviewId) => {
        try {
            return await api.put(`/interviews/${interviewId}/complete`);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Schedule an interview
     * @param {Object} scheduleData Interview scheduling data
     * @returns {Promise<Object>} Scheduled interview data
     */
    scheduleInterview: async (scheduleData) => {
        try {
            return await api.post('/interviews/schedule', scheduleData);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Cancel a scheduled interview
     * @param {string} interviewId Interview ID
     * @returns {Promise<Object>} Confirmation
     */
    cancelInterview: async (interviewId) => {
        try {
            return await api.delete(`/interviews/${interviewId}`);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Reschedule an interview
     * @param {string} interviewId Interview ID
     * @param {Object} scheduleData New scheduling data
     * @returns {Promise<Object>} Updated interview data
     */
    rescheduleInterview: async (interviewId, scheduleData) => {
        try {
            return await api.put(`/interviews/${interviewId}/reschedule`, scheduleData);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get available domains for interviews
     * @returns {Promise<Array>} List of available domains
     */
    getAvailableDomains: async () => {
        try {
            return await api.get('/interviews/domains');
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get available languages for interviews
     * @returns {Promise<Array>} List of available languages
     */
    getAvailableLanguages: async () => {
        try {
            return await api.get('/interviews/languages');
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get transcription for an interview
     * @param {string} interviewId Interview ID
     * @returns {Promise<Object>} Interview transcript
     */
    getTranscript: async (interviewId) => {
        try {
            return await api.get(`/interviews/${interviewId}/transcript`);
        } catch (error) {
            throw error;
        }
    }
};

export { interviewService };