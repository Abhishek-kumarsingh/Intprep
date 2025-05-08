import React, { useState, useEffect, useRef, useContext } from 'react';
import { InterviewContext } from '../../contexts/InterviewContext';
import Button from '../common/Button';

/**
 * Voice Interface Component
 * Handles voice interaction for the interview process
 * Includes text-to-speech and speech-to-text functionality
 */
const VoiceInterface = () => {
    const {
        currentQuestion,
        submitResponse,
        loading,
        currentInterview,
        interviewStatus
    } = useContext(InterviewContext);

    // State for voice recording
    const [isRecording, setIsRecording] = useState(false);
    const [recordedText, setRecordedText] = useState('');
    const [isPlaying, setIsPlaying] = useState(false);
    const [error, setError] = useState(null);

    // References to speech recognition and speech synthesis
    const recognitionRef = useRef(null);
    const synthRef = useRef(null);

    /**
     * Initialize speech synthesis and speech recognition on component mount
     */
    useEffect(() => {
        // Initialize Web Speech API
        if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = true;
            recognitionRef.current.lang = 'en-US'; // Default to English

            // Set up recognition event handlers
            recognitionRef.current.onresult = (event) => {
                let interimTranscript = '';
                let finalTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        finalTranscript += transcript;
                    } else {
                        interimTranscript += transcript;
                    }
                }

                // Update recorded text with both final and interim results
                setRecordedText(finalTranscript || interimTranscript);
            };

            recognitionRef.current.onerror = (event) => {
                console.error('Speech recognition error', event.error);
                setError(`Speech recognition error: ${event.error}`);
                setIsRecording(false);
            };
        } else {
            setError('Speech recognition is not supported in your browser');
        }

        // Initialize speech synthesis
        if ('speechSynthesis' in window) {
            synthRef.current = window.speechSynthesis;
        } else {
            setError('Text-to-speech is not supported in your browser');
        }

        // Clean up on component unmount
        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
            if (synthRef.current) {
                synthRef.current.cancel();
            }
        };
    }, []);

    /**
     * Update speech recognition language when interview language changes
     */
    useEffect(() => {
        if (recognitionRef.current && currentInterview?.language) {
            // Map interview language to BCP 47 language tag
            const langMap = {
                english: 'en-US',
                hindi: 'hi-IN',
                spanish: 'es-ES',
                german: 'de-DE',
                french: 'fr-FR',
            };

            recognitionRef.current.lang = langMap[currentInterview.language.toLowerCase()] || 'en-US';
        }
    }, [currentInterview?.language]);

    /**
     * Speak the current question when it changes
     */
    useEffect(() => {
        if (currentQuestion && synthRef.current && !isPlaying) {
            speakText(currentQuestion.text);
        }
    }, [currentQuestion]);

    /**
     * Start voice recording
     */
    const startRecording = () => {
        setError(null);
        setRecordedText('');

        if (recognitionRef.current) {
            recognitionRef.current.start();
            setIsRecording(true);
        } else {
            setError('Speech recognition could not be initialized');
        }
    };

    /**
     * Stop voice recording
     */
    const stopRecording = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            setIsRecording(false);
        }
    };

    /**
     * Convert text to speech and play it
     * @param {string} text Text to speak
     */
    const speakText = (text) => {
        if (!synthRef.current) {
            setError('Text-to-speech is not available');
            return;
        }

        // Stop any current speech
        synthRef.current.cancel();

        const utterance = new SpeechSynthesisUtterance(text);

        // Set language based on interview settings
        if (currentInterview?.language) {
            const langMap = {
                english: 'en-US',
                hindi: 'hi-IN',
                spanish: 'es-ES',
                german: 'de-DE',
                french: 'fr-FR',
            };

            utterance.lang = langMap[currentInterview.language.toLowerCase()] || 'en-US';
        }

        // Event handlers for speech synthesis
        utterance.onstart = () => {
            setIsPlaying(true);
        };

        utterance.onend = () => {
            setIsPlaying(false);
        };

        utterance.onerror = (event) => {
            console.error('Speech synthesis error', event);
            setError('Error playing speech');
            setIsPlaying(false);
        };

        // Play the speech
        synthRef.current.speak(utterance);
    };

    /**
     * Handle submit of voice response
     */
    const handleSubmit = async () => {
        if (!recordedText.trim()) {
            setError('Please record your answer before submitting');
            return;
        }

        try {
            await submitResponse(recordedText);
            setRecordedText('');
        } catch (err) {
            setError('Failed to submit response. Please try again.');
            console.error('Error submitting response:', err);
        }
    };

    /**
     * Replay the current question
     */
    const handleReplayQuestion = () => {
        if (currentQuestion) {
            speakText(currentQuestion.text);
        }
    };

    // If interview is completed, don't show the voice interface
    if (interviewStatus === 'completed') {
        return null;
    }

    return (
        <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl mx-auto">
            <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    Question:
                </h3>
                <div className="p-4 bg-gray-50 rounded-lg">
                    {currentQuestion ? (
                        <p className="text-gray-700">{currentQuestion.text}</p>
                    ) : (
                        <p className="text-gray-500 italic">Loading question...</p>
                    )}

                    {/* Replay button */}
                    {currentQuestion && (
                        <button
                            onClick={handleReplayQuestion}
                            disabled={isPlaying}
                            className="mt-2 text-indigo-600 hover:text-indigo-800 flex items-center text-sm"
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
                                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                                />
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                            Replay Question
                        </button>
                    )}
                </div>
            </div>

            <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    Your Answer:
                </h3>
                <div className="p-4 bg-gray-50 rounded-lg min-h-[100px] mb-2">
                    {recordedText ? (
                        <p className="text-gray-700">{recordedText}</p>
                    ) : (
                        <p className="text-gray-500 italic">
                            {isRecording
                                ? "I'm listening... speak your answer"
                                : "Click 'Start Recording' to begin your answer"
                            }
                        </p>
                    )}
                </div>

                {error && (
                    <p className="text-sm text-red-500 mb-2">{error}</p>
                )}

                <div className="flex space-x-3">
                    {!isRecording ? (
                        <Button
                            onClick={startRecording}
                            variant="primary"
                            disabled={loading || isPlaying || !currentQuestion}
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
                                    d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                                />
                            </svg>
                            Start Recording
                        </Button>
                    ) : (
                        <Button
                            onClick={stopRecording}
                            variant="danger"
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
                                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z"
                                />
                            </svg>
                            Stop Recording
                        </Button>
                    )}

                    <Button
                        onClick={handleSubmit}
                        disabled={!recordedText.trim() || loading || isRecording}
                        variant="secondary"
                    >
                        Submit Answer
                    </Button>

                    <Button
                        onClick={() => setRecordedText('')}
                        disabled={!recordedText.trim() || loading || isRecording}
                        variant="outline"
                    >
                        Clear
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default VoiceInterface;