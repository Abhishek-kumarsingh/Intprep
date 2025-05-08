import React, { createContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';

// Create the Authentication Context
export const AuthContext = createContext(null);

/**
 * Authentication Provider Component
 * Manages user authentication state throughout the application
 * @param {Object} props Component props
 * @param {React.ReactNode} props.children Child components that will have access to this context
 */
export const AuthProvider = ({ children }) => {
    // User state - null when not authenticated
    const [user, setUser] = useState(null);
    // Loading state for authentication operations
    const [loading, setLoading] = useState(true);
    // Potential error messages from authentication operations
    const [error, setError] = useState(null);

    /**
     * Loads the user data from local storage or authentication token
     * on initial component mount
     */
    useEffect(() => {
        const initializeAuth = async () => {
            try {
                // Check if user is already logged in (token exists)
                const token = localStorage.getItem('authToken');

                if (token) {
                    // Verify token and load user data
                    const userData = await authService.getCurrentUser();
                    setUser(userData);
                }
            } catch (err) {
                console.error('Authentication initialization error:', err);
                // Clear potentially invalid tokens
                localStorage.removeItem('authToken');
                setError('Session expired. Please log in again.');
            } finally {
                setLoading(false);
            }
        };

        initializeAuth();
    }, []);

    /**
     * Log in a user with provided credentials
     * @param {string} email User's email
     * @param {string} password User's password
     * @returns {Promise<Object>} User data on successful login
     */
    const login = useCallback(async (email, password) => {
        setLoading(true);
        setError(null);

        try {
            const response = await authService.login(email, password);
            localStorage.setItem('authToken', response.token);
            setUser(response.user);
            return response.user;
        } catch (err) {
            setError(err.message || 'Failed to log in. Please try again.');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Register a new user
     * @param {Object} userData User registration data
     * @returns {Promise<Object>} User data on successful registration
     */
    const register = useCallback(async (userData) => {
        setLoading(true);
        setError(null);

        try {
            const response = await authService.register(userData);
            localStorage.setItem('authToken', response.token);
            setUser(response.user);
            return response.user;
        } catch (err) {
            setError(err.message || 'Registration failed. Please try again.');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Log out the current user
     */
    const logout = useCallback(async () => {
        try {
            await authService.logout();
        } catch (err) {
            console.error('Logout error:', err);
        } finally {
            // Always clear local storage and user state regardless of API success
            localStorage.removeItem('authToken');
            setUser(null);
        }
    }, []);

    // Context value object with authentication state and functions
    const contextValue = {
        user,
        loading,
        error,
        login,
        register,
        logout,
        isAuthenticated: !!user,
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};
