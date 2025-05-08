import React, { useState } from 'react';
import Button from '../common/Button';

/**
 * Learning Path Generator Component
 * Displays personalized learning path with daily activities and resources
 * @param {Object} props Component props
 * @param {Object} props.learningPath Learning path data
 * @param {Function} props.onScheduleFollowUp Callback for scheduling a follow-up interview
 */
const LearningPathGenerator = ({ learningPath, onScheduleFollowUp }) => {
    const [selectedDay, setSelectedDay] = useState(0);

    if (!learningPath) {
        return (
            <div className="bg-white rounded-lg shadow-md p-6 max-w-4xl mx-auto">
                <div className="animate-pulse">
                    <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-5/6 mb-6"></div>
                    <div className="flex space-x-2 mb-4">
                        <div className="h-8 bg-gray-200 rounded w-16"></div>
                        <div className="h-8 bg-gray-200 rounded w-16"></div>
                        <div className="h-8 bg-gray-200 rounded w-16"></div>
                    </div>
                    <div className="h-64 bg-gray-200 rounded mb-4"></div>
                    <div className="h-10 bg-gray-200 rounded w-40"></div>
                </div>
            </div>
        );
    }

    // Duration in days of the learning path
    const duration = learningPath.days?.length || 0;

    // Get the selected day's data
    const dayData = learningPath.days?.[selectedDay] || {
        day: selectedDay + 1,
        activities: [],
    };

    /**
     * Calculate progress percentage
     * @returns {number} Progress percentage
     */
    const calculateProgress = () => {
        if (!learningPath.progress || !duration) return 0;
        return Math.round((learningPath.progress / duration) * 100);
    };

    return (
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Your Personalized Learning Path
            </h2>

            <p className="text-gray-600 mb-6">
                Follow this customized {duration}-day plan to improve your skills and prepare for your next interview.
            </p>

            {/* Progress Indicator */}
            <div className="mb-6">
                <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">
                        Overall Progress
                    </span>
                    <span className="text-sm font-medium text-gray-700">
                        {calculateProgress()}%
                    </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                        className="bg-indigo-600 h-2.5 rounded-full"
                        style={{ width: `${calculateProgress()}%` }}
                    ></div>
                </div>
            </div>

            {/* Day Selector */}
            <div className="overflow-x-auto pb-4 mb-6">
                <div className="flex space-x-2 min-w-max">
                    {Array.from({ length: duration }).map((_, index) => (
                        <button
                            key={index}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${selectedDay === index
                                ? 'bg-indigo-600 text-white'
                                : index < learningPath.progress
                                    ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            onClick={() => setSelectedDay(index)}
                        >
                            Day {index + 1}
                            {index < learningPath.progress && (
                                <span className="ml-1">✓</span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Day Content */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">
                    Day {dayData.day}: {dayData.title || 'Learning Activities'}
                </h3>

                <div className="space-y-6">
                    {/* Focus Areas */}
                    {dayData.focusAreas && dayData.focusAreas.length > 0 && (
                        <div>
                            <h4 className="text-lg font-medium text-gray-700 mb-2">
                                Today's Focus Areas:
                            </h4>
                            <ul className="list-disc pl-5 space-y-1 text-gray-700">
                                {dayData.focusAreas.map((area, index) => (
                                    <li key={index}>{area}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Activities */}
                    <div>
                        <h4 className="text-lg font-medium text-gray-700 mb-2">
                            Activities:
                        </h4>

                        <ul className="space-y-4">
                            {dayData.activities && dayData.activities.length > 0 ? (
                                dayData.activities.map((activity, index) => (
                                    <li
                                        key={index}
                                        className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm"
                                    >
                                        <div className="flex items-start">
                                            {/* Activity check/status */}
                                            <div className="mr-3">
                                                {activity.completed ? (
                                                    <div className="h-6 w-6 bg-green-100 rounded-full flex items-center justify-center">
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            className="h-4 w-4 text-green-600"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={2}
                                                                d="M5 13l4 4L19 7"
                                                            />
                                                        </svg>
                                                    </div>
                                                ) : (
                                                    <div className="h-6 w-6 border border-gray-300 rounded-full"></div>
                                                )}
                                            </div>

                                            {/* Activity content */}
                                            <div className="flex-1">
                                                <h5 className="font-medium text-gray-900 mb-1">
                                                    {activity.title}
                                                </h5>

                                                <p className="text-sm text-gray-700 mb-3">
                                                    {activity.description}
                                                </p>

                                                {/* Activity duration */}
                                                <div className="flex items-center text-sm text-gray-500 mb-3">
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        className="h-4 w-4 mr-1"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth={2}
                                                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                                        />
                                                    </svg>
                                                    Estimated Time: {activity.duration || '30 minutes'}
                                                </div>

                                                {/* Activity resource links */}
                                                {activity.resources && activity.resources.length > 0 && (
                                                    <div className="space-y-2">
                                                        <p className="text-sm font-medium text-gray-700">Resources:</p>
                                                        <ul className="space-y-1">
                                                            {activity.resources.map((resource, resIndex) => (
                                                                <li key={resIndex}>
                                                                    <a
                                                                        href={resource.url}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center"
                                                                    >
                                                                        {resource.type === 'video' ? (
                                                                            <svg
                                                                                xmlns="http://www.w3.org/2000/svg"
                                                                                className="h-4 w-4 mr-1"
                                                                                fill="none"
                                                                                viewBox="0 0 24 24"
                                                                                stroke="currentColor"
                                                                            >
                                                                                <path
                                                                                    strokeLinecap="round"
                                                                                    strokeLinejoin="round"
                                                                                    strokeWidth={2}
                                                                                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                                                                                />
                                                                                <path
                                                                                    strokeLinecap="round"
                                                                                    strokeLinejoin="round"
                                                                                    strokeWidth={2}
                                                                                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                                                                />
                                                                            </svg>
                                                                        ) : resource.type === 'article' ? (
                                                                            <svg
                                                                                xmlns="http://www.w3.org/2000/svg"
                                                                                className="h-4 w-4 mr-1"
                                                                                fill="none"
                                                                                viewBox="0 0 24 24"
                                                                                stroke="currentColor"
                                                                            >
                                                                                <path
                                                                                    strokeLinecap="round"
                                                                                    strokeLinejoin="round"
                                                                                    strokeWidth={2}
                                                                                    d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                                                                                />
                                                                            </svg>
                                                                        ) : resource.type === 'exercise' ? (
                                                                            <svg
                                                                                xmlns="http://www.w3.org/2000/svg"
                                                                                className="h-4 w-4 mr-1"
                                                                                fill="none"
                                                                                viewBox="0 0 24 24"
                                                                                stroke="currentColor"
                                                                            >
                                                                                <path
                                                                                    strokeLinecap="round"
                                                                                    strokeLinejoin="round"
                                                                                    strokeWidth={2}
                                                                                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                                                                                />
                                                                            </svg>
                                                                        ) : (
                                                                            <svg
                                                                                xmlns="http://www.w3.org/2000/svg"
                                                                                className="h-4 w-4 mr-1"
                                                                                fill="none"
                                                                                viewBox="0 0 24 24"
                                                                                stroke="currentColor"
                                                                            >
                                                                                <path
                                                                                    strokeLinecap="round"
                                                                                    strokeLinejoin="round"
                                                                                    strokeWidth={2}
                                                                                    d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                                                                                />
                                                                            </svg>
                                                                        )}
                                                                        {resource.title}
                                                                    </a>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}

                                                {/* Mark as completed button */}
                                                <div className="mt-3">
                                                    <button
                                                        className={`text-sm font-medium py-1 px-2 rounded ${activity.completed
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-gray-100 text-gray-800 hover:bg-indigo-100 hover:text-indigo-800'
                                                            }`}
                                                        disabled={activity.completed}
                                                    >
                                                        {activity.completed ? 'Completed' : 'Mark as Completed'}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </li>
                                ))
                            ) : (
                                <li className="text-gray-500 italic">
                                    No activities scheduled for this day.
                                </li>
                            )}
                        </ul>
                    </div>

                    {/* Reflection Questions */}
                    {dayData.reflectionQuestions && dayData.reflectionQuestions.length > 0 && (
                        <div>
                            <h4 className="text-lg font-medium text-gray-700 mb-2">
                                Daily Reflection:
                            </h4>
                            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                                <ul className="space-y-2">
                                    {dayData.reflectionQuestions.map((question, index) => (
                                        <li key={index}>
                                            <p className="text-gray-700">{index + 1}. {question}</p>
                                            <textarea
                                                className="mt-1 w-full px-3 py-2 text-gray-700 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                rows="2"
                                                placeholder="Your reflection..."
                                            ></textarea>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Follow-up Interview Scheduling */}
            <div className="bg-indigo-50 rounded-lg p-6 border border-indigo-100">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div className="mb-4 md:mb-0">
                        <h3 className="text-lg font-semibold text-indigo-800 mb-1">
                            Schedule Your Follow-up Interview
                        </h3>
                        <p className="text-gray-700">
                            Recommended after completing this learning path to assess your progress.
                        </p>
                    </div>
                    <Button
                        variant="primary"
                        onClick={onScheduleFollowUp}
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

export default LearningPathGenerator;