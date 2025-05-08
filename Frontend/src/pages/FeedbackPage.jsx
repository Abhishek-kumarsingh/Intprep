import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FeedbackContext } from '../contexts/FeedbackContext';
import PerformanceSummary from '../components/feedback/PerformanceSummary';
import ImprovementSuggestions from '../components/feedback/ImprovementSuggestions';
import LearningPathGenerator from '../components/feedback/LearningPathGenerator';
import Button from '../components/common/Button';

/**
 * Feedback Page Component
 * Displays interview feedback and improvement suggestions
 */
const FeedbackPage = () => {
    const { interviewId } = useParams();

    const {
        getFeedbackByInterviewId,
        currentFeedback,
        learningPath,
        generateLearningPath,
        loading,
        error
    } = useContext(FeedbackContext);

    // Local state
    const [activeTab, setActiveTab] = useState('summary');
    const [isGeneratingPath, setIsGeneratingPath] = useState(false);

    /**
     * Load feedback data when component mounts
     */
    useEffect(() => {
        const loadFeedback = async () => {
            if (interviewId) {
                await getFeedbackByInterviewId(interviewId);
            }
        };

        loadFeedback();
    }, [interviewId, getFeedbackByInterviewId]);

    /**
     * Handle learning path generation
     * @param {string} feedbackId ID of the feedback to generate path from
     */
    const handleGenerateLearningPath = async (feedbackId) => {
        setIsGeneratingPath(true);

        try {
            await generateLearningPath(feedbackId);
            setActiveTab('learning-path');
        } catch (err) {
            console.error('Error generating learning path:', err);
        } finally {
            setIsGeneratingPath(false);
        }
    };

    /**
     * Handle follow-up interview scheduling
     */
    const handleScheduleFollowUp = () => {
        // Navigate to scheduling page with feedback ID
        window.location.href = `/scheduling?type=follow-up&feedbackId=${currentFeedback?.id}`;
    };

    /**
     * Get tab class name based on active state
     * @param {string} tab Tab identifier
     * @returns {string} CSS class names
     */
    const getTabClass = (tab) => {
        return activeTab === tab
            ? 'bg-white text-indigo-700 border-indigo-700'
            : 'bg-gray-100 text-gray-600 border-gray-300 hover:bg-gray-200';
    };

    /**
     * Render loading state
     */
    const renderLoading = () => (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
                <div className="animate-spin mx-auto h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full"></div>
                <p className="mt-4 text-gray-600">Loading your feedback...</p>
            </div>
        </div>
    );

    /**
     * Render error state
     */
    const renderError = () => (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-16 w-16 text-red-500 mx-auto mb-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                </svg>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Feedback</h2>
                <p className="text-gray-600 mb-6">
                    {error || "We couldn't load your interview feedback. Please try again."}
                </p>
                <div className="flex justify-center">
                    <Button
                        variant="primary"
                        onClick={() => getFeedbackByInterviewId(interviewId)}
                    >
                        Try Again
                    </Button>
                </div>
            </div>
        </div>
    );

    if (loading && !currentFeedback) {
        return renderLoading();
    }
    if (error && !currentFeedback) {
        return renderError();
    }

    return (
        <div className="bg-gray-50 min-h-screen py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">
                        Your Interview Feedback
                    </h1>
                    <p className="text-gray-600">
                        Review your performance and get personalized recommendations to improve.
                    </p>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap space-x-2 mb-6">
                    <button
                        className={`px-4 py-2 rounded-md border-b-2 font-medium transition-colors ${getTabClass('summary')}`}
                        onClick={() => setActiveTab('summary')}
                    >
                        Performance Summary
                    </button>
                    <button
                        className={`px-4 py-2 rounded-md border-b-2 font-medium transition-colors ${getTabClass('improvements')}`}
                        onClick={() => setActiveTab('improvements')}
                    >
                        Improvements
                    </button>
                    <button
                        className={`px-4 py-2 rounded-md border-b-2 font-medium transition-colors ${getTabClass('learning-path')}`}
                        onClick={() => setActiveTab('learning-path')}
                        disabled={!learningPath}
                    >
                        Learning Path
                    </button>
                </div>

                {/* Tab Content */}
                <div className="mb-6">
                    {activeTab === 'summary' && (
                        <PerformanceSummary feedback={currentFeedback} />
                    )}

                    {activeTab === 'improvements' && (
                        <ImprovementSuggestions
                            feedback={currentFeedback}
                            onGenerateLearningPath={handleGenerateLearningPath}
                        />
                    )}

                    {activeTab === 'learning-path' && (
                        learningPath ? (
                            <LearningPathGenerator
                                learningPath={learningPath}
                                onScheduleFollowUp={handleScheduleFollowUp}
                            />
                        ) : (
                            <div className="bg-white rounded-lg shadow-md p-8 text-center">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-16 w-16 text-indigo-500 mx-auto mb-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                                    />
                                </svg>
                                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                                    No Learning Path Generated Yet
                                </h2>
                                <p className="text-gray-600 mb-6">
                                    Generate a personalized learning path based on your interview feedback.
                                </p>
                                <Button
                                    variant="primary"
                                    onClick={() => handleGenerateLearningPath(currentFeedback?.id)}
                                    isLoading={isGeneratingPath}
                                    disabled={isGeneratingPath || !currentFeedback}
                                >
                                    {isGeneratingPath ? 'Generating...' : 'Generate Learning Path'}
                                </Button>
                            </div>
                        )
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap justify-center space-x-4">
                    <Link to="/interview">
                        <Button variant="primary">
                            Take Another Interview
                        </Button>
                    </Link>

                    <Link to="/dashboard">
                        <Button variant="outline">
                            Go to Dashboard
                        </Button>
                    </Link>

                    <Button
                        variant="secondary"
                        onClick={handleScheduleFollowUp}
                    >
                        Schedule Follow-up
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default FeedbackPage;