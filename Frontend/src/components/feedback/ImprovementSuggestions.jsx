import React, { useState } from 'react';
import Button from '../common/Button';

/**
 * Improvement Suggestions Component
 * Displays personalized improvement suggestions based on interview feedback
 * @param {Object} props Component props
 * @param {Object} props.feedback Feedback data with improvement areas
 * @param {Function} props.onGenerateLearningPath Callback when learning path generation is requested
 */
const ImprovementSuggestions = ({ feedback, onGenerateLearningPath }) => {
    const [activeTab, setActiveTab] = useState('technical');

    if (!feedback) {
        return (
            <div className="bg-white rounded-lg shadow-md p-6 max-w-3xl mx-auto">
                <div className="animate-pulse">
                    <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-5/6 mb-6"></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="h-64 bg-gray-200 rounded"></div>
                        <div className="h-64 bg-gray-200 rounded"></div>
                    </div>
                </div>
            </div>
        );
    }

    // Parse feedback data into categories
    const recommendations = {
        technical: feedback.technicalRecommendations || [],
        communication: feedback.communicationRecommendations || [],
        english: feedback.englishRecommendations || [],
    };

    // Generate learning resources by category
    const learningResources = {
        technical: feedback.technicalResources || [],
        communication: feedback.communicationResources || [],
        english: feedback.englishResources || [],
    };

    /**
     * Handle tab change
     * @param {string} tab Tab identifier
     */
    const handleTabChange = (tab) => {
        setActiveTab(tab);
    };

    /**
     * Get tab class name based on active state
     * @param {string} tab Tab identifier
     * @returns {string} CSS class name
     */
    const getTabClass = (tab) => {
        return activeTab === tab
            ? 'border-indigo-500 text-indigo-600 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm'
            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm';
    };

    /**
     * Handle request to generate learning path
     */
    const handleGeneratePath = () => {
        if (onGenerateLearningPath) {
            onGenerateLearningPath(feedback.id);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Improvement Suggestions
            </h2>

            <p className="text-gray-600 mb-6">
                Based on your interview performance, we've identified specific areas for improvement and resources to help you grow.
            </p>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button
                        className={getTabClass('technical')}
                        onClick={() => handleTabChange('technical')}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 mr-1 inline"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                            />
                        </svg>
                        Technical Skills
                    </button>

                    <button
                        className={getTabClass('communication')}
                        onClick={() => handleTabChange('communication')}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 mr-1 inline"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                            />
                        </svg>
                        Communication
                    </button>

                    <button
                        className={getTabClass('english')}
                        onClick={() => handleTabChange('english')}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 mr-1 inline"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
                            />
                        </svg>
                        English Language
                    </button>
                </nav>
            </div>

            {/* Tab Content */}
            <div className="mb-8">
                {/* Technical Tab Content */}
                <div className={activeTab === 'technical' ? 'block' : 'hidden'}>
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">
                        Technical Improvement Areas
                    </h3>

                    {recommendations.technical.length > 0 ? (
                        <ul className="space-y-3 mb-6">
                            {recommendations.technical.map((item, index) => (
                                <li key={index} className="bg-blue-50 rounded-lg p-3 flex">
                                    <span className="text-blue-600 mr-2">•</span>
                                    <span className="text-gray-700">{item}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-500 italic mb-6">
                            No specific technical improvement areas identified.
                        </p>
                    )}

                    <h4 className="text-md font-medium text-gray-800 mb-3">
                        Recommended Resources:
                    </h4>

                    {learningResources.technical.length > 0 ? (
                        <ul className="space-y-3">
                            {learningResources.technical.map((resource, index) => (
                                <li key={index} className="bg-gray-50 rounded-lg p-3">
                                    <div className="font-medium text-indigo-600 mb-1">
                                        {resource.title}
                                    </div>
                                    <p className="text-sm text-gray-600 mb-2">
                                        {resource.description}
                                    </p>
                                    <a
                                        href={resource.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-indigo-500 hover:text-indigo-700 flex items-center"
                                    >
                                        {resource.type === 'video' ? 'Watch Video' :
                                            resource.type === 'article' ? 'Read Article' :
                                                resource.type === 'course' ? 'Take Course' :
                                                    'Learn More'}
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="h-4 w-4 ml-1"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                            />
                                        </svg>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-500 italic">
                            No specific technical resources available at the moment.
                        </p>
                    )}
                </div>

                {/* Communication Tab Content */}
                <div className={activeTab === 'communication' ? 'block' : 'hidden'}>
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">
                        Communication Improvement Areas
                    </h3>

                    {recommendations.communication.length > 0 ? (
                        <ul className="space-y-3 mb-6">
                            {recommendations.communication.map((item, index) => (
                                <li key={index} className="bg-purple-50 rounded-lg p-3 flex">
                                    <span className="text-purple-600 mr-2">•</span>
                                    <span className="text-gray-700">{item}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-500 italic mb-6">
                            No specific communication improvement areas identified.
                        </p>
                    )}

                    <h4 className="text-md font-medium text-gray-800 mb-3">
                        Recommended Resources:
                    </h4>

                    {learningResources.communication.length > 0 ? (
                        <ul className="space-y-3">
                            {learningResources.communication.map((resource, index) => (
                                <li key={index} className="bg-gray-50 rounded-lg p-3">
                                    <div className="font-medium text-indigo-600 mb-1">
                                        {resource.title}
                                    </div>
                                    <p className="text-sm text-gray-600 mb-2">
                                        {resource.description}
                                    </p>
                                    <a
                                        href={resource.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-indigo-500 hover:text-indigo-700 flex items-center"
                                    >
                                        {resource.type === 'video' ? 'Watch Video' :
                                            resource.type === 'article' ? 'Read Article' :
                                                resource.type === 'course' ? 'Take Course' :
                                                    'Learn More'}
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="h-4 w-4 ml-1"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                            />
                                        </svg>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-500 italic">
                            No specific communication resources available at the moment.
                        </p>
                    )}
                </div>

                {/* English Language Tab Content */}
                <div className={activeTab === 'english' ? 'block' : 'hidden'}>
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">
                        English Language Improvement Areas
                    </h3>

                    {recommendations.english.length > 0 ? (
                        <ul className="space-y-3 mb-6">
                            {recommendations.english.map((item, index) => (
                                <li key={index} className="bg-green-50 rounded-lg p-3 flex">
                                    <span className="text-green-600 mr-2">•</span>
                                    <span className="text-gray-700">{item}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-500 italic mb-6">
                            No specific English language improvement areas identified.
                        </p>
                    )}

                    <h4 className="text-md font-medium text-gray-800 mb-3">
                        Recommended Resources:
                    </h4>

                    {learningResources.english.length > 0 ? (
                        <ul className="space-y-3">
                            {learningResources.english.map((resource, index) => (
                                <li key={index} className="bg-gray-50 rounded-lg p-3">
                                    <div className="font-medium text-indigo-600 mb-1">
                                        {resource.title}
                                    </div>
                                    <p className="text-sm text-gray-600 mb-2">
                                        {resource.description}
                                    </p>
                                    <a
                                        href={resource.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-indigo-500 hover:text-indigo-700 flex items-center"
                                    >
                                        {resource.type === 'video' ? 'Watch Video' :
                                            resource.type === 'article' ? 'Read Article' :
                                                resource.type === 'course' ? 'Take Course' :
                                                    'Learn More'}
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="h-4 w-4 ml-1"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                            />
                                        </svg>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-500 italic">
                            No specific English language resources available at the moment.
                        </p>
                    )}
                </div>
            </div>

            {/* Generate Learning Path */}
            <div className="bg-indigo-50 rounded-lg p-5 mb-4">
                <h3 className="text-lg font-semibold text-indigo-800 mb-2">
                    Personalized Learning Path
                </h3>
                <p className="text-gray-700 mb-4">
                    Get a customized learning path with daily activities, exercises, and resources tailored to your specific improvement areas.
                </p>
                <div className="flex justify-end">
                    <Button
                        variant="primary"
                        onClick={handleGeneratePath}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 mr-1"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >   <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 14l-7 7m0 0l-7-7m7 7V3"
                            />
                        </svg>
                        Generate Learning Path
                    </Button>
                </div>
            </div>

            {/* Schedule Follow-up Interview */}
            <div className="bg-green-50 rounded-lg p-5">
                <h3 className="text-lg font-semibold text-green-800 mb-2">
                    Schedule Follow-up Interview
                </h3>
                <p className="text-gray-700 mb-4">
                    Practice makes perfect! Schedule a follow-up interview after completing your learning path to measure your progress.
                </p>
                <div className="flex justify-end">
                    <Button
                        variant="outline"
                        onClick={() => window.location.href = '/scheduling'}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 mr-1"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                        </svg>
                        Schedule Follow-up
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ImprovementSuggestions;