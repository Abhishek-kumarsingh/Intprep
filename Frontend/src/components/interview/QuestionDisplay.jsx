import React, { useState, useEffect } from 'react';

/**
 * Question Display Component
 * Displays interview questions with optional typing animation
 * @param {Object} props Component props
 * @param {Object} props.question Question object with text and metadata
 * @param {boolean} props.animate Whether to animate the question typing
 * @param {Function} props.onQuestionDisplayed Callback when question is fully displayed
 * @param {string} props.className Additional CSS classes
 */
const QuestionDisplay = ({
    question,
    animate = true,
    onQuestionDisplayed,
    className = ''
}) => {
    const [displayText, setDisplayText] = useState('');
    const [isAnimating, setIsAnimating] = useState(animate);

    // Animate question text typing effect
    useEffect(() => {
        if (!question?.text) {
            setDisplayText('');
            return;
        }

        if (!animate) {
            setDisplayText(question.text);
            if (onQuestionDisplayed) {
                onQuestionDisplayed();
            }
            return;
        }

        setIsAnimating(true);
        setDisplayText('');

        const text = question.text;
        let index = 0;

        // Type out text character by character
        const typingInterval = setInterval(() => {
            if (index < text.length) {
                setDisplayText((prev) => prev + text.charAt(index));
                index++;
            } else {
                clearInterval(typingInterval);
                setIsAnimating(false);
                if (onQuestionDisplayed) {
                    onQuestionDisplayed();
                }
            }
        }, 30); // Speed of typing

        return () => {
            clearInterval(typingInterval);
        };
    }, [question, animate, onQuestionDisplayed]);

    // Handle manual skip of animation
    const handleSkipAnimation = () => {
        if (isAnimating && question?.text) {
            setDisplayText(question.text);
            setIsAnimating(false);
            if (onQuestionDisplayed) {
                onQuestionDisplayed();
            }
        }
    };

    return (
        <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center">
                    <div className="bg-indigo-100 rounded-full p-2 mr-3">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6 text-indigo-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                            />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">
                        Interviewer Question
                        {question?.number && (
                            <span className="text-gray-500 font-normal ml-2">
                                (Question {question.number})
                            </span>
                        )}
                    </h3>
                </div>

                {isAnimating && (
                    <button
                        onClick={handleSkipAnimation}
                        className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center"
                    >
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
                                d="M13 5l7 7-7 7M5 5l7 7-7 7"
                            />
                        </svg>
                        Skip Animation
                    </button>
                )}
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-800">
                    {displayText}
                    {isAnimating && <span className="animate-pulse">|</span>}
                </p>

                {question?.hint && !isAnimating && (
                    <div className="mt-4 bg-blue-50 p-3 rounded-md border border-blue-100">
                        <div className="flex items-start">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5 text-blue-600 mr-2 mt-0.5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                            <div>
                                <span className="font-medium text-blue-800">Hint:</span>
                                <p className="text-blue-800 mt-1 text-sm">{question.hint}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuestionDisplay;
