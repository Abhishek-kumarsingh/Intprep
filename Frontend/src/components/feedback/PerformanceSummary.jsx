import React from 'react';

/**
 * Performance Summary Component
 * Displays a summary of interview performance with scores and feedback
 * @param {Object} props Component props
 * @param {Object} props.feedback Feedback data to display
 */
const PerformanceSummary = ({ feedback }) => {
    if (!feedback) {
        return (
            <div className="bg-white rounded-lg shadow-md p-6 max-w-3xl mx-auto">
                <div className="animate-pulse">
                    <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-5/6 mb-6"></div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="h-32 bg-gray-200 rounded"></div>
                        <div className="h-32 bg-gray-200 rounded"></div>
                        <div className="h-32 bg-gray-200 rounded"></div>
                    </div>
                </div>
            </div>
        );
    }

    // Calculate overall score
    const overallScore = Math.round(
        (feedback.technicalScore + feedback.communicationScore + feedback.englishProficiencyScore) / 3
    );

    /**
     * Get color based on score value
     * @param {number} score Score value
     * @returns {string} CSS color class
     */
    const getScoreColor = (score) => {
        if (score >= 80) return 'text-green-600';
        if (score >= 60) return 'text-yellow-600';
        return 'text-red-600';
    };

    /**
     * Get emoji based on score value
     * @param {number} score Score value
     * @returns {string} Emoji character
     */
    const getScoreEmoji = (score) => {
        if (score >= 80) return '😄';
        if (score >= 60) return '🙂';
        if (score >= 40) return '😐';
        return '😕';
    };

    /**
     * Format CEFR level with description
     * @param {string} level CEFR level (A1-C2)
     * @returns {Object} Level information
     */
    const formatCEFRLevel = (level) => {
        const descriptions = {
            'A1': 'Beginner - Can use basic phrases and expressions',
            'A2': 'Elementary - Can communicate in simple and routine tasks',
            'B1': 'Intermediate - Can deal with most situations while traveling',
            'B2': 'Upper Intermediate - Can interact with native speakers with fluency',
            'C1': 'Advanced - Can use language flexibly and effectively',
            'C2': 'Proficient - Can express ideas fluently and precisely',
        };

        return {
            level,
            description: descriptions[level] || '',
        };
    };

    const englishLevel = formatCEFRLevel(feedback.englishLevel || 'B2');

    return (
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Interview Performance Summary
            </h2>

            <p className="text-gray-600 mb-6">
                {feedback.interviewDate
                    ? `Interview conducted on ${new Date(feedback.interviewDate).toLocaleDateString()}`
                    : 'Recent interview assessment'
                }
            </p>

            {/* Overall Score */}
            <div className="mb-8 text-center">
                <div className="inline-block rounded-full bg-gray-100 p-4 mb-2">
                    <div
                        className={`text-5xl font-bold ${getScoreColor(overallScore)}`}
                        style={{ minWidth: '80px' }}
                    >
                        {overallScore}%
                    </div>
                </div>
                <h3 className="text-xl font-semibold">Overall Performance</h3>
                <p className="text-gray-600">
                    {getScoreEmoji(overallScore)} {' '}
                    {overallScore >= 80 ? 'Excellent job!' :
                        overallScore >= 60 ? 'Good effort!' :
                            overallScore >= 40 ? 'Room for improvement' :
                                'Needs significant improvement'}
                </p>
            </div>

            {/* Score Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Technical Score */}
                <div className="bg-gray-50 rounded-lg p-5 text-center">
                    <div className={`text-4xl font-bold mb-2 ${getScoreColor(feedback.technicalScore)}`}>
                        {feedback.technicalScore}%
                    </div>
                    <h4 className="text-lg font-medium text-gray-800">Technical Skills</h4>
                    <p className="text-sm text-gray-600 mt-2">
                        {feedback.technicalScore >= 80 ? 'Strong technical expertise' :
                            feedback.technicalScore >= 60 ? 'Good technical understanding' :
                                feedback.technicalScore >= 40 ? 'Basic technical knowledge' :
                                    'Limited technical proficiency'}
                    </p>
                </div>

                {/* Communication Score */}
                <div className="bg-gray-50 rounded-lg p-5 text-center">
                    <div className={`text-4xl font-bold mb-2 ${getScoreColor(feedback.communicationScore)}`}>
                        {feedback.communicationScore}%
                    </div>
                    <h4 className="text-lg font-medium text-gray-800">Communication</h4>
                    <p className="text-sm text-gray-600 mt-2">
                        {feedback.communicationScore >= 80 ? 'Excellent communicator' :
                            feedback.communicationScore >= 60 ? 'Clear and effective' :
                                feedback.communicationScore >= 40 ? 'Adequate expression' :
                                    'Communication needs work'}
                    </p>
                </div>

                {/* English Proficiency Score */}
                <div className="bg-gray-50 rounded-lg p-5 text-center">
                    <div className={`text-4xl font-bold mb-2 ${getScoreColor(feedback.englishProficiencyScore)}`}>
                        {feedback.englishProficiencyScore}%
                    </div>
                    <h4 className="text-lg font-medium text-gray-800">English Proficiency</h4>
                    <div className="mt-2">
                        <span className="inline-block bg-indigo-100 text-indigo-800 text-xs font-medium px-2.5 py-0.5 rounded">
                            CEFR Level: {englishLevel.level}
                        </span>
                        <p className="text-xs text-gray-600 mt-1">
                            {englishLevel.description}
                        </p>
                    </div>
                </div>
            </div>

            {/* Strengths and Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* Strengths */}
                <div className="bg-green-50 rounded-lg p-5">
                    <h4 className="text-lg font-medium text-green-800 mb-3 flex items-center">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 mr-2"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                        Strengths
                    </h4>
                    <ul className="space-y-2 text-sm text-gray-700">
                        {feedback.strengths && feedback.strengths.length > 0 ? (
                            feedback.strengths.map((strength, index) => (
                                <li key={index} className="flex items-start">
                                    <span className="text-green-500 mr-2">✓</span>
                                    {strength}
                                </li>
                            ))
                        ) : (
                            <li className="text-gray-500 italic">No specific strengths highlighted</li>
                        )}
                    </ul>
                </div>

                {/* Areas for Improvement */}
                <div className="bg-red-50 rounded-lg p-5">
                    <h4 className="text-lg font-medium text-red-800 mb-3 flex items-center">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 mr-2"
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
                        Areas for Improvement
                    </h4>
                    <ul className="space-y-2 text-sm text-gray-700">
                        {feedback.weaknesses && feedback.weaknesses.length > 0 ? (
                            feedback.weaknesses.map((weakness, index) => (
                                <li key={index} className="flex items-start">
                                    <span className="text-red-500 mr-2">!</span>
                                    {weakness}
                                </li>
                            ))
                        ) : (
                            <li className="text-gray-500 italic">No specific areas for improvement highlighted</li>
                        )}
                    </ul>
                </div>
            </div>

            {/* Detailed Analysis */}
            <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">
                    Detailed Analysis
                </h3>
                <div className="bg-gray-50 rounded-lg p-5">
                    <p className="text-gray-700 whitespace-pre-line">
                        {feedback.detailedAnalysis ||
                            "A detailed analysis of your interview performance will be available soon."}
                    </p>
                </div>
            </div>

            {/* English Assessment Details */}
            <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">
                    English Language Assessment
                </h3>
                <div className="bg-gray-50 rounded-lg p-5">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {/* Pronunciation */}
                        <div className="text-center">
                            <div className="text-base font-medium text-gray-700 mb-1">Pronunciation</div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5 mb-1">
                                <div
                                    className="bg-blue-600 h-2.5 rounded-full"
                                    style={{ width: `${feedback.pronunciationScore || 0}%` }}
                                ></div>
                            </div>
                            <div className="text-sm text-gray-500">{feedback.pronunciationScore || 0}%</div>
                        </div>

                        {/* Fluency */}
                        <div className="text-center">
                            <div className="text-base font-medium text-gray-700 mb-1">Fluency</div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5 mb-1">
                                <div
                                    className="bg-blue-600 h-2.5 rounded-full"
                                    style={{ width: `${feedback.fluencyScore || 0}%` }}
                                ></div>
                            </div>
                            <div className="text-sm text-gray-500">{feedback.fluencyScore || 0}%</div>
                        </div>

                        {/* Grammar */}
                        <div className="text-center">
                            <div className="text-base font-medium text-gray-700 mb-1">Grammar</div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5 mb-1">
                                <div
                                    className="bg-blue-600 h-2.5 rounded-full"
                                    style={{ width: `${feedback.grammarScore || 0}%` }}
                                ></div>
                            </div>
                            <div className="text-sm text-gray-500">{feedback.grammarScore || 0}%</div>
                        </div>

                        {/* Vocabulary */}
                        <div className="text-center">
                            <div className="text-base font-medium text-gray-700 mb-1">Vocabulary</div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5 mb-1">
                                <div
                                    className="bg-blue-600 h-2.5 rounded-full"
                                    style={{ width: `${feedback.vocabularyScore || 0}%` }}
                                ></div>
                            </div>
                            <div className="text-sm text-gray-500">{feedback.vocabularyScore || 0}%</div>
                        </div>
                    </div>

                    <div className="mt-4 text-sm text-gray-700">
                        <p><strong>English Proficiency Comments:</strong></p>
                        <p className="mt-1">{feedback.englishComments || "No specific comments on English proficiency."}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PerformanceSummary;