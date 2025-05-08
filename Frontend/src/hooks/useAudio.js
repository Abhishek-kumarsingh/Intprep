import { useState, useEffect, useRef } from 'react';

/**
 * Custom hook for handling audio recording and playback
 * @param {Object} options Configuration options
 * @param {boolean} options.autoStart Whether to start recording automatically
 * @param {number} options.maxDuration Maximum recording duration in seconds
 * @returns {Object} Audio recording state and control methods
 */
const useAudio = ({ autoStart = false, maxDuration = 300 } = {}) => {
    // Recording state
    const [isRecording, setIsRecording] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [audioBlob, setAudioBlob] = useState(null);
    const [audioUrl, setAudioUrl] = useState(null);
    const [error, setError] = useState(null);
    const [duration, setDuration] = useState(0);

    // Playback state
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);

    // Refs to store non-reactive data
    const mediaRecorderRef = useRef(null);
    const streamRef = useRef(null);
    const audioChunksRef = useRef([]);
    const timerRef = useRef(null);
    const audioRef = useRef(null);

    /**
     * Initialize media recorder and start recording
     * @returns {Promise<void>}
     */
    const startRecording = async () => {
        if (isRecording) return;

        setError(null);
        setAudioBlob(null);
        setAudioUrl(null);
        audioChunksRef.current = [];

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    audioChunksRef.current.push(e.data);
                }
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const audioUrl = URL.createObjectURL(audioBlob);

                setAudioBlob(audioBlob);
                setAudioUrl(audioUrl);
                setIsRecording(false);
                setIsPaused(false);

                // Clean up stream tracks
                if (streamRef.current) {
                    streamRef.current.getTracks().forEach(track => track.stop());
                }

                // Clear timer
                if (timerRef.current) {
                    clearInterval(timerRef.current);
                    timerRef.current = null;
                }
            };

            // Start recording
            mediaRecorder.start(100);
            setIsRecording(true);

            // Start timer
            let seconds = 0;
            timerRef.current = setInterval(() => {
                seconds++;
                setDuration(seconds);

                // Stop recording if max duration is reached
                if (seconds >= maxDuration && mediaRecorder.state === 'recording') {
                    stopRecording();
                }
            }, 1000);
        } catch (err) {
            console.error('Error starting recording:', err);
            setError(err.message || 'Failed to access microphone');
        }
    };

    /**
     * Pause recording
     */
    const pauseRecording = () => {
        if (!isRecording || isPaused || !mediaRecorderRef.current) return;

        if (mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.pause();
            setIsPaused(true);

            // Pause timer
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        }
    };

    /**
     * Resume recording
     */
    const resumeRecording = () => {
        if (!isRecording || !isPaused || !mediaRecorderRef.current) return;

        if (mediaRecorderRef.current.state === 'paused') {
            mediaRecorderRef.current.resume();
            setIsPaused(false);

            // Resume timer
            let seconds = duration;
            timerRef.current = setInterval(() => {
                seconds++;
                setDuration(seconds);

                // Stop recording if max duration is reached
                if (seconds >= maxDuration && mediaRecorderRef.current?.state === 'recording') {
                    stopRecording();
                }
            }, 1000);
        }
    };

    /**
     * Stop recording
     */
    const stopRecording = () => {
        if (!isRecording || !mediaRecorderRef.current) return;

        if (mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
    };

    /**
     * Start audio playback
     */
    const playAudio = () => {
        if (!audioUrl || isPlaying) return;

        if (!audioRef.current) {
            audioRef.current = new Audio(audioUrl);

            audioRef.current.addEventListener('timeupdate', () => {
                setCurrentTime(audioRef.current.currentTime);
            });

            audioRef.current.addEventListener('ended', () => {
                setIsPlaying(false);
                setCurrentTime(0);
            });
        }

        audioRef.current.currentTime = 0;
        audioRef.current.play()
            .then(() => {
                setIsPlaying(true);
            })
            .catch(err => {
                console.error('Error playing audio:', err);
                setError(err.message || 'Failed to play audio');
            });
    };

    /**
     * Pause audio playback
     */
    const pauseAudio = () => {
        if (!audioRef.current || !isPlaying) return;

        audioRef.current.pause();
        setIsPlaying(false);
    };

    /**
     * Format time in seconds to MM:SS format
     * @param {number} seconds Time in seconds
     * @returns {string} Formatted time string
     */
    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    /**
     * Clean up resources when unmounting
     */
    useEffect(() => {
        // Auto-start recording if enabled
        if (autoStart) {
            startRecording();
        }

        return () => {
            // Stop recording if in progress
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
            }

            // Stop and clean up audio stream
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }

            // Clear timer
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }

            // Clean up audio player
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.src = '';
            }

            // Revoke object URL to avoid memory leaks
            if (audioUrl) {
                URL.revokeObjectURL(audioUrl);
            }
        };
    }, [autoStart, audioUrl]);

    return {
        // Recording state
        isRecording,
        isPaused,
        audioBlob,
        audioUrl,
        error,
        duration,
        formattedDuration: formatTime(duration),

        // Playback state
        isPlaying,
        currentTime,
        formattedCurrentTime: formatTime(currentTime),

        // Control methods
        startRecording,
        pauseRecording,
        resumeRecording,
        stopRecording,
        playAudio,
        pauseAudio,
    };
};

export default useAudio;
