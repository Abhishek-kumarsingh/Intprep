import React, { createContext, useState, useCallback, useContext } from 'react';
import { feedbackService } from '../services/feedbackService';
import { AuthContext } from './AuthContext';

// Create Feedback Context
export const FeedbackContext = createContext(null);

/**
 * Feedback Provider Component
 * Manages feedback data and operations for interview assessments
 * @param {Object} props Component props
 * @param {React.ReactNode} props.children Child components that will have access to this context
 */
export const FeedbackProvider = ({ children }) => {
    const { user } = useContext(AuthContext);

    // Current feedback being viewed
    const [currentFeedback, setCurrentFeedback] = useState(null);
    // Loading state for feedback operations
    const [loading, setLoading] = useState(false);
    // Error state for feedback operations
    const [error, setError] = useState(null);
    // User's feedback history
    const [feedbackHistory, setFeedbackHistory] = useState([]);
    // Learning path generated from feedback
    const [learningPath, setLearningPath] = useState(null);

    /**
     * Get feedback for a specific interview
     * @param {string} interviewId ID of the interview to get feedback for
     * @returns {Promise<Object>} Feedback data
     */
    const getFeedbackByInterviewId = useCallback(async (interviewId) => {
        if (!user) {
            setError('User must be authenticated to view feedback');
            return null;
        }

        setLoading(true);
        setError(null);

        try {
            const feedback = await feedbackService.getFeedbackByInterviewId(interviewId);
            setCurrentFeedback(feedback);
            return feedback;
        } catch (err) {
            setError(err.message || 'Failed to load feedback. Please try again.');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [user]);

    /**
     * Generate a new learning path based on feedback
     * @param {string} feedbackId ID of the feedback to generate learning path from
     * @returns {Promise<Object>} Learning path data
     */
    const generateLearningPath = useCallback(async (feedbackId) => {
        if (!user) {
            setError('User must be authenticated to generate a learning path');
            return null;
        }

        setLoading(true);
        setError(null);

        try {
            const path = await feedbackService.generateLearningPath(feedbackId);
            setLearningPath(path);
            return path;
        } catch (err) {
            setError(err.message || 'Failed to generate learning path. Please try again.');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [user]);

    /**
     * Load all feedback for the current user
     * @returns {Promise<Array>} Array of feedback objects
     */
    const loadFeedbackHistory = useCallback(async () => {
        if (!user) return [];

        setLoading(true);

        try {
            const history = await feedbackService.getUserFeedback(user.id);
            setFeedbackHistory(history);
            return history;
        } catch (err) {
            console.error('Error loading feedback history:', err);
            return [];
        } finally {
            setLoading(false);
        }
    }, [user]);

    /**
     * Schedule a follow-up interview based on feedback
     * @param {string} feedbackId ID of the feedback for the follow-up
     * @param {Date} scheduledDate Date to schedule the follow-up interview
     * @returns {Promise<Object>} Scheduled interview data
     */
    const scheduleFollowUpInterview = useCallback(async (feedbackId, scheduledDate) => {
        if (!user) {
            setError('User must be authenticated to schedule a follow-up');
            return null;
        }

        setLoading(true);
        setError(null);

        try {
            const scheduledInterview = await feedbackService.scheduleFollowUp(
                feedbackId,
                scheduledDate
            );
            return scheduledInterview;
        } catch (err) {
            setError(err.message || 'Failed to schedule follow-up. Please try again.');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [user]);

    // Context value object with feedback state and functions
    const contextValue = {
        currentFeedback,
        loading,
        error,
        feedbackHistory,
        learningPath,
        getFeedbackByInterviewId,
        generateLearningPath,
        loadFeedbackHistory,
        scheduleFollowUpInterview,
    };

    return (
        <FeedbackContext.Provider value={contextValue}>
            {children}
        </FeedbackContext.Provider>
    );
};