import React, { createContext, useState, useCallback, useContext } from 'react';
import { interviewService } from '../services/interviewService';
import { AuthContext } from './AuthContext';

// Create Interview Context
export const InterviewContext = createContext(null);

/**
 * Interview Provider Component
 * Manages interview state, configuration, and progress throughout the application
 * @param {Object} props Component props
 * @param {React.ReactNode} props.children Child components that will have access to this context
 */
export const InterviewProvider = ({ children }) => {
    const { user } = useContext(AuthContext);

    // Current interview session state
    const [currentInterview, setCurrentInterview] = useState(null);
    // Current question being asked
    const [currentQuestion, setCurrentQuestion] = useState(null);
    // User's response to the current question
    const [currentResponse, setCurrentResponse] = useState(null);
    // Loading state for interview operations
    const [loading, setLoading] = useState(false);
    // Error state for interview operations
    const [error, setError] = useState(null);
    // Interview history for the current user
    const [interviewHistory, setInterviewHistory] = useState([]);
    // Selected domain for the interview
    const [selectedDomain, setSelectedDomain] = useState(null);
    // Selected language for the interview
    const [selectedLanguage, setSelectedLanguage] = useState('English');
    // Interview status (not-started, in-progress, completed)
    const [interviewStatus, setInterviewStatus] = useState('not-started');
    // Resume data for resume-based interviews
    const [resumeData, setResumeData] = useState(null);

    /**
     * Start a new interview session
     * @param {Object} config Interview configuration object
     * @param {string} config.domain Domain for the interview (e.g., 'Frontend', 'Backend')
     * @param {string} config.language Language for the interview
     * @param {Object} config.resumeData Optional resume data for personalized interviews
     */
    const startInterview = useCallback(async (config) => {
        if (!user) {
            setError('User must be authenticated to start an interview');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Update local state with selected options
            setSelectedDomain(config.domain);
            setSelectedLanguage(config.language || 'English');
            setResumeData(config.resumeData || null);

            // Create interview session on backend
            const interview = await interviewService.createInterview({
                userId: user.id,
                domain: config.domain,
                language: config.language || 'English',
                resumeId: config.resumeData?.id,
            });

            setCurrentInterview(interview);
            setInterviewStatus('in-progress');

            // Get first question
            const firstQuestion = await interviewService.getNextQuestion(interview.id);
            setCurrentQuestion(firstQuestion);

            return interview;
        } catch (err) {
            setError(err.message || 'Failed to start interview. Please try again.');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [user]);

    /**
     * Submit user's response to the current question and get the next question
     * @param {string} response User's response to the current question
     */
    const submitResponse = useCallback(async (response) => {
        if (!currentInterview || !currentQuestion) {
            setError('No active interview session');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Set current response for UI updates
            setCurrentResponse(response);

            // Submit response to backend
            await interviewService.submitResponse(
                currentInterview.id,
                currentQuestion.id,
                response
            );

            // Get next question from backend
            const nextQuestion = await interviewService.getNextQuestion(currentInterview.id);

            if (nextQuestion) {
                setCurrentQuestion(nextQuestion);
                setCurrentResponse(null);
            } else {
                // No more questions - interview complete
                setInterviewStatus('completed');
                // Update interview data with completed status
                const updatedInterview = await interviewService.completeInterview(currentInterview.id);
                setCurrentInterview(updatedInterview);
            }

            return nextQuestion;
        } catch (err) {
            setError(err.message || 'Failed to process response. Please try again.');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [currentInterview, currentQuestion]);

    /**
     * End the current interview session early
     */
    const endInterview = useCallback(async () => {
        if (!currentInterview) {
            return;
        }

        setLoading(true);

        try {
            // Mark interview as completed on backend
            await interviewService.completeInterview(currentInterview.id);
            setInterviewStatus('completed');

            // Clear current question and response
            setCurrentQuestion(null);
            setCurrentResponse(null);
        } catch (err) {
            console.error('Error ending interview:', err);
        } finally {
            setLoading(false);
        }
    }, [currentInterview]);

    /**
     * Load user's interview history
     */
    const loadInterviewHistory = useCallback(async () => {
        if (!user) return;

        setLoading(true);

        try {
            const history = await interviewService.getUserInterviews(user.id);
            setInterviewHistory(history);
            return history;
        } catch (err) {
            console.error('Error loading interview history:', err);
        } finally {
            setLoading(false);
        }
    }, [user]);

    // Context value object with interview state and functions
    const contextValue = {
        currentInterview,
        currentQuestion,
        currentResponse,
        loading,
        error,
        interviewHistory,
        selectedDomain,
        selectedLanguage,
        interviewStatus,
        resumeData,
        startInterview,
        submitResponse,
        endInterview,
        loadInterviewHistory,
        setSelectedDomain,
        setSelectedLanguage,
        setResumeData,
    };

    return (
        <InterviewContext.Provider value={contextValue}>
            {children}
        </InterviewContext.Provider>
    );
};
