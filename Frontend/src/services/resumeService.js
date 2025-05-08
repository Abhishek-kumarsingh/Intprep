/**
 * Resume Service
 * Handles resume upload, parsing, and analysis operations
 */

import api from './api';

const resumeService = {
    /**
     * Upload and parse resume
     * @param {FormData} formData Form data with resume file
     * @param {Function} onProgress Progress callback function
     * @returns {Promise<Object>} Parsed resume data
     */
    uploadAndParseResume: async (formData, onProgress) => {
        try {
            return await api.upload('/resumes/parse', formData, onProgress);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get resume by ID
     * @param {string} resumeId Resume ID
     * @returns {Promise<Object>} Resume data
     */
    getResume: async (resumeId) => {
        try {
            return await api.get(`/resumes/${resumeId}`);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get all resumes for a user
     * @param {string} userId User ID
     * @returns {Promise<Array>} List of user's resumes
     */
    getUserResumes: async (userId) => {
        try {
            return await api.get('/resumes', { userId });
        } catch (error) {
            throw error;
        }
    },

    /**
     * Update resume data
     * @param {string} resumeId Resume ID
     * @param {Object} resumeData Updated resume data
     * @returns {Promise<Object>} Updated resume
     */
    updateResume: async (resumeId, resumeData) => {
        try {
            return await api.put(`/resumes/${resumeId}`, resumeData);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Delete resume
     * @param {string} resumeId Resume ID
     * @returns {Promise<Object>} Deletion confirmation
     */
    deleteResume: async (resumeId) => {
        try {
            return await api.delete(`/resumes/${resumeId}`);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Extract skills from resume
     * @param {string} resumeId Resume ID
     * @returns {Promise<Object>} Extracted skills
     */
    extractSkills: async (resumeId) => {
        try {
            return await api.get(`/resumes/${resumeId}/skills`);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Generate interview questions based on resume
     * @param {string} resumeId Resume ID
     * @param {string} domain Interview domain
     * @returns {Promise<Array>} Generated interview questions
     */
    generateQuestions: async (resumeId, domain) => {
        try {
            return await api.get(`/resumes/${resumeId}/questions`, { domain });
        } catch (error) {
            throw error;
        }
    },

    /**
     * Check if resume is optimized for a specific job role
     * @param {string} resumeId Resume ID
     * @param {string} jobRole Target job role
     * @returns {Promise<Object>} Resume optimization analysis
     */
    analyzeResumeForRole: async (resumeId, jobRole) => {
        try {
            return await api.post(`/resumes/${resumeId}/analyze`, { jobRole });
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get suggestions to improve resume
     * @param {string} resumeId Resume ID
     * @returns {Promise<Object>} Resume improvement suggestions
     */
    getResumeSuggestions: async (resumeId) => {
        try {
            return await api.get(`/resumes/${resumeId}/suggestions`);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Download resume in different formats
     * @param {string} resumeId Resume ID
     * @param {string} format File format (pdf, docx, etc.)
     * @returns {Promise<Blob>} Resume file
     */
    downloadResume: async (resumeId, format = 'pdf') => {
        try {
            const response = await api.get(`/resumes/${resumeId}/download`, {
                format,
                responseType: 'blob'
            });

            return response;
        } catch (error) {
            throw error;
        }
    }
};

export { resumeService };