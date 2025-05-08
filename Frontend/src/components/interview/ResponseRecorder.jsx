import React, { useState, useRef, useEffect } from 'react';
import Button from '../common/Button';

/**
 * Response Recorder Component
 * Records and handles user's audio or text responses to interview questions
 * @param {Object} props Component props
 * @param {Function} props.onResponseSubmit Callback when response is submitted
 * @param {boolean} props.isAudioEnabled Whether audio recording is enabled
 * @param {boolean} props.isProcessing Whether the system is processing a response
 * @param {string} props.className Additional CSS classes
 */
const ResponseRecorder = ({
    onResponseSubmit,
    isAudioEnabled = true,
    isProcessing = false,
    className = ''
}) => {
    // Recording state
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [audioBlob, setAudioBlob] = useState(null);
    const [audioURL, setAudioURL] = useState(null);
    const [recordingError, setRecordingError] = useState(null);

    // Text response state
    const [textResponse, setTextResponse] = useState('');
    const [isAudioMode, setIsAudioMode] = useState(isAudioEnabled);

    // References
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const timerRef = useRef(null);
    const audioPlayerRef = useRef(null);

    // Initialize audio recording when component mounts
    useEffect(() => {
        if (!isAudioEnabled) {
            setIsAudioMode(false);
            return;
        }

        // Check if browser supports audio recording
        const initializeRecorder = async () => {
            try {
                // Request microphone permissions
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

                // Create media recorder
                mediaRecorderRef.current = new MediaRecorder(stream);

                // Set up event handlers
                mediaRecorderRef.current.ondataavailable = (e) => {
                    if (e.data.size > 0) {
                        audioChunksRef.current.push(e.data);
                    }
                };

                mediaRecorderRef.current.onstop = () => {
                    // Create audio blob from chunks
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                    setAudioBlob(audioBlob);

                    // Create URL for audio playback
                    const audioURL = URL.createObjectURL(audioBlob);
                    setAudioURL(audioURL);

                    // Reset chunks for next recording
                    audioChunksRef.current = [];
                };

                setIsAudioMode(true);
                setRecordingError(null);
            } catch (err) {
                console.error('Error initializing audio recorder:', err);
                setRecordingError('Could not access microphone. Please check permissions.');
                setIsAudioMode(false);
            }
        };

        initializeRecorder();

        // Clean up function
        return () => {
            if (audioURL) {
                URL.revokeObjectURL(audioURL);
            }

            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, [isAudioEnabled]);

    /**
     * Start recording audio
     */
    const startRecording = () => {
        if (!mediaRecorderRef.current) {
            setRecordingError('Microphone access is required for recording');
            return;
        }

        try {
            // Reset previous recording
            setAudioBlob(null);
            setAudioURL(null);
            setRecordingTime(0);

            // Start recording
            mediaRecorderRef.current.start();
            setIsRecording(true);

            // Start timer
            timerRef.current = setInterval(() => {
                setRecordingTime((prevTime) => prevTime + 1);
            }, 1000);
        } catch (err) {
            console.error('Error starting recording:', err);
            setRecordingError('Failed to start recording. Please try again.');
        }
    };

    /**
     * Stop recording audio
     */
    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            try {
                mediaRecorderRef.current.stop();
                clearInterval(timerRef.current);
                setIsRecording(false);
            } catch (err) {
                console.error('Error stopping recording:', err);
                setRecordingError('Failed to stop recording. Please try again.');
            }
        }
    };

    /**
     * Format recording time in MM:SS format
     * @param {number} seconds Time in seconds
     * @returns {string} Formatted time string
     */
    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    /**
     * Handle text response change
     * @param {Object} e Change event
     */
    const handleTextChange = (e) => {
        setTextResponse(e.target.value);
    };

    /**
     * Toggle between audio and text input modes
     */
    const toggleInputMode = () => {
        if (isRecording) {
            stopRecording();
        }
        setIsAudioMode(!isAudioMode);
    };

    /**
     * Submit the response (audio or text)
     */
    const handleSubmit = () => {
        if (isAudioMode && audioBlob) {
            onResponseSubmit({ type: 'audio', data: audioBlob, url: audioURL });
        } else if (!isAudioMode && textResponse.trim()) {
            onResponseSubmit({ type: 'text', data: textResponse });
        } else {
            setRecordingError('Please record an audio response or enter text before submitting');
        }
    };

    /**
     * Reset the current response
     */
    const handleReset = () => {
        if (isAudioMode) {
            setAudioBlob(null);
            setAudioURL(null);
            if (audioPlayerRef.current) {
                audioPlayerRef.current.pause();
                audioPlayerRef.current.currentTime = 0;
            }
        } else {
            setTextResponse('');
        }
    };

    return (
        <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    Your Response
                </h3>

                {isAudioEnabled && (
                    <div className="mb-4 flex justify-end">
                        <Button
                            variant="outline"
                            onClick={toggleInputMode}
                            size="small"
                            disabled={isProcessing}
                        >
                            Switch to {isAudioMode ? 'Text' : 'Audio'} Mode
                        </Button>
                    </div>
                )}
            </div>

            {recordingError && (
                <div className="bg-red-50 border border-red-200 text-red-800 rounded-md p-3 mb-4">
                    {recordingError}
                </div>
            )}

            {/* Audio Recording Mode */}
            {isAudioMode && (
                <div className="mb-4">
                    {!audioURL ? (
                        <div className="bg-gray-50 rounded-lg p-6 flex flex-col items-center justify-center border-2 border-dashed border-gray-300">
                            {!isRecording ? (
                                <div className="text-center">
                                    <div className="bg-indigo-100 rounded-full p-4 mb-4 mx-auto inline-block">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="h-8 w-8 text-indigo-600"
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
                                    </div>
                                    <p className="text-gray-600 mb-4">
                                        Click the button below to start recording your response
                                    </p>
                                    <Button
                                        variant="primary"
                                        onClick={startRecording}
                                        disabled={isProcessing}
                                    >
                                        Start Recording
                                    </Button>
                                </div>
                            ) : (
                                <div className="text-center">
                                    <div className="flex items-center justify-center mb-4">
                                        <div className="bg-red-100 rounded-full p-4 relative">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="h-8 w-8 text-red-600"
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
                                            <span className="absolute top-0 right-0 h-3 w-3 bg-red-600 rounded-full animate-pulse"></span>
                                        </div>
                                        <div className="ml-4 text-xl font-medium">
                                            {formatTime(recordingTime)}
                                        </div>
                                    </div>
                                    <p className="text-gray-600 mb-4">
                                        Recording in progress... Speak clearly and at a natural pace.
                                    </p>
                                    <Button
                                        variant="danger"
                                        onClick={stopRecording}
                                    >
                                        Stop Recording
                                    </Button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                            <div className="mb-4">
                                <audio
                                    ref={audioPlayerRef}
                                    src={audioURL}
                                    controls
                                    className="w-full"
                                />
                            </div>
                            <div className="flex justify-between">
                                <Button
                                    variant="outline"
                                    onClick={handleReset}
                                    disabled={isProcessing}
                                >
                                    Record Again
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Text Input Mode */}
            {!isAudioMode && (
                <div className="mb-4">
                    <textarea
                        placeholder="Type your response here..."
                        value={textResponse}
                        onChange={handleTextChange}
                        disabled={isProcessing}
                        className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    ></textarea>
                </div>
            )}

            <div className="flex justify-end space-x-3">
                <Button
                    variant="outline"
                    onClick={handleReset}
                    disabled={isProcessing || (!audioURL && !textResponse)}
                >
                    Clear
                </Button>

                <Button
                    variant="primary"
                    onClick={handleSubmit}
                    disabled={isProcessing || (!audioURL && !textResponse.trim())}
                    isLoading={isProcessing}
                >
                    Submit Response
                </Button>
            </div>
        </div>
    );
};

export default ResponseRecorder;
