/**
 * Base API service for handling HTTP requests
 * Configures axios instance with authentication and error handling
 */

import axios from 'axios';

// API base URL from environment variables (VITE_ prefix for Vite)
const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

/**
 * Request interceptor
 * Adds authentication token to requests if available
 */
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('authToken');

        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

/**
 * Response interceptor
 * Handles common API errors and authentication issues
 */
apiClient.interceptors.response.use(
    (response) => {
        return response.data;
    },
    (error) => {
        const { response } = error;

        // Handle authentication errors
        if (response && response.status === 401) {
            // Clear token if it's expired or invalid
            localStorage.removeItem('authToken');

            // Redirect to login if not already there
            if (window.location.pathname !== '/login') {
                window.location.href = '/login?session_expired=true';
            }
        }

        // Format error response
        const errorMessage = response?.data?.message || 'Something went wrong. Please try again later.';

        return Promise.reject({
            message: errorMessage,
            status: response?.status,
            data: response?.data
        });
    }
);

/**
 * Helper methods for API requests
 */
const api = {
    /**
     * Make GET request
     * @param {string} url API endpoint
     * @param {Object} params URL parameters
     * @returns {Promise} API response
     */
    get: (url, params = {}) => {
        return apiClient.get(url, { params });
    },

    /**
     * Make POST request
     * @param {string} url API endpoint
     * @param {Object} data Request payload
     * @returns {Promise} API response
     */
    post: (url, data = {}) => {
        return apiClient.post(url, data);
    },

    /**
     * Make PUT request
     * @param {string} url API endpoint
     * @param {Object} data Request payload
     * @returns {Promise} API response
     */
    put: (url, data = {}) => {
        return apiClient.put(url, data);
    },

    /**
     * Make PATCH request
     * @param {string} url API endpoint
     * @param {Object} data Request payload
     * @returns {Promise} API response
     */
    patch: (url, data = {}) => {
        return apiClient.patch(url, data);
    },

    /**
     * Make DELETE request
     * @param {string} url API endpoint
     * @param {Object} params URL parameters
     * @returns {Promise} API response
     */
    delete: (url, params = {}) => {
        return apiClient.delete(url, { params });
    },

    /**
     * Upload a file
     * @param {string} url API endpoint
     * @param {FormData} formData Form data with file
     * @param {Function} onProgress Progress callback
     * @returns {Promise} API response
     */
    upload: (url, formData, onProgress) => {
        return apiClient.post(url, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            },
            onUploadProgress: (progressEvent) => {
                const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                if (onProgress) {
                    onProgress(percentCompleted);
                }
            }
        });
    }
};

export default api;
