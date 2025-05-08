import { useState, useEffect, useCallback, useContext } from 'react';
import { InterviewContext } from '../contexts/InterviewContext';

/**
 * Custom hook for managing interview flow and interactions
 * @param {Object} options Configuration options
 * @param {string} options.interviewId ID of existing interview (optional)
 * @returns {Object} Interview state and control methods
 */
const useInterview = ({ interviewId = null } = {}) => {
    const {
        startInterview,
        submitResponse,
        currentInterview,
        currentQuestion,
        selectedDomain,
        selectedLanguage,
        resumeData,
        interviewStatus,
        endInterview,
        loading
    } = useContext(InterviewContext);

    // Local state
    const [responses, setResponses] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [timeRemaining, setTimeRemaining] = useState(null);
    const [userConfidence, setUserConfidence] = useState({});
    const [interviewDuration, setInterviewDuration] = useState(0);
    const [error, setError] = useState(null);

    /**
     * Initialize interview with provided parameters
     * @param {Object} params Interview parameters
     * @returns {Promise<void>}
     */
    const initializeInterview = useCallback(async (params) => {
        try {
            await startInterview({
                domain: params.domain || selectedDomain,
                language: params.language || selectedLanguage,
                resumeData: params.resumeData || resumeData
            });
        } catch (err) {
            setError(err.message || 'Failed to start interview');
            console.error('Error starting interview:', err);
        }
    }, [startInterview, selectedDomain, selectedLanguage, resumeData]);

    /**
     * Submit user's response to the current question
     * @param {string} responseText User's response text
     * @param {number} confidenceLevel User's confidence level (1-5)
     * @returns {Promise<void>}
     */
    const submitUserResponse = useCallback(async (responseText, confidenceLevel = 3) => {
        try {
            // Add response to local state
            const newResponse = {
                questionId: currentQuestion?.id,
                questionText: currentQuestion?.text,
                responseText,
                confidenceLevel,
                timestamp: new Date()
            };

            setResponses(prev => [...prev, newResponse]);

            // Update confidence tracking
            setUserConfidence(prev => ({
                ...prev,
                [currentQuestion?.id]: confidenceLevel
            }));

            // Submit to context
            await submitResponse(responseText);

            // Update question index
            setCurrentQuestionIndex(prevIndex => prevIndex + 1);
        } catch (err) {
            setError(err.message || 'Failed to submit response');
            console.error('Error submitting response:', err);
        }
    }, [currentQuestion, submitResponse]);

    /**
     * Skip the current question
     * @returns {Promise<void>}
     */
    const skipQuestion = useCallback(async () => {
        try {
            // Add skipped response to local state
            const skippedResponse = {
                questionId: currentQuestion?.id,
                questionText: currentQuestion?.text,
                responseText: '[SKIPPED]',
                confidenceLevel: 0,
                timestamp: new Date(),
                skipped: true
            };

            setResponses(prev => [...prev, skippedResponse]);

            // Submit empty response to context
            await submitResponse('');

            // Update question index
            setCurrentQuestionIndex(prevIndex => prevIndex + 1);
        } catch (err) {
            setError(err.message || 'Failed to skip question');
            console.error('Error skipping question:', err);
        }
    }, [currentQuestion, submitResponse]);

    /**
     * End the interview and process results
     * @returns {Promise<void>}
     */
    const finishInterview = useCallback(async () => {
        try {
            await endInterview();
        } catch (err) {
            setError(err.message || 'Failed to end interview');
            console.error('Error ending interview:', err);
        }
    }, [endInterview]);

    /**
     * Calculate statistics about the interview
     * @returns {Object} Interview statistics
     */
    const getInterviewStats = useCallback(() => {
        const totalQuestions = responses.length;
        const skippedQuestions = responses.filter(r => r.skipped).length;
        const averageConfidence = responses.length > 0
            ? responses.reduce((sum, r) => sum + (r.confidenceLevel || 0), 0) / responses.length
            : 0;

        // Calculate average response time
        let totalResponseTime = 0;
        for (let i = 1; i < responses.length; i++) {
            const timeDiff = new Date(responses[i].timestamp) - new Date(responses[i - 1].timestamp);
            totalResponseTime += timeDiff;
        }
        const averageResponseTime = responses.length > 1
            ? totalResponseTime / (responses.length - 1)
            : 0;

        return {
            totalQuestions,
            completedQuestions: totalQuestions - skippedQuestions,
            skippedQuestions,
            averageConfidence,
            averageResponseTime: Math.round(averageResponseTime / 1000), // in seconds
            interviewDuration
        };
    }, [responses, interviewDuration]);

    /**
     * Track interview duration
     */
    useEffect(() => {
        let intervalId = null;

        if (interviewStatus === 'in-progress') {
            const startTime = Date.now();

            intervalId = setInterval(() => {
                const duration = Math.floor((Date.now() - startTime) / 1000); // in seconds
                setInterviewDuration(duration);
            }, 1000);
        }

        return () => {
            if (intervalId) {
                clearInterval(intervalId);
            }
        };
    }, [interviewStatus]);

    /**
     * Load existing interview if ID is provided
     */
    useEffect(() => {
        if (interviewId && !currentInterview) {
            // Logic to load existing interview would go here
            // This would depend on your API implementation
        }
    }, [interviewId, currentInterview]);

    return {
        // Interview state
        currentInterview,
        currentQuestion,
        responses,
        currentQuestionIndex,
        timeRemaining,
        interviewStatus,
        loading,
        error,

        // Interview control methods
        initializeInterview,
        submitUserResponse,
        skipQuestion,
        finishInterview,

        // Helper methods
        getInterviewStats,
        setUserConfidence,

        // Interview metadata
        domain: selectedDomain,
        language: selectedLanguage,
        duration: interviewDuration
    };
};

export default useInterview;
