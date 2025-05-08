import { useState, useCallback } from 'react';
import { resumeService } from '../services/resumeService';

/**
 * Custom hook for resume parsing and analysis
 * @returns {Object} Resume parsing state and methods
 */
const useResumeParsing = () => {
    // State for resume data
    const [resumeData, setResumeData] = useState(null);
    const [extractedSkills, setExtractedSkills] = useState([]);
    const [extractedExperience, setExtractedExperience] = useState([]);
    const [extractedProjects, setExtractedProjects] = useState([]);

    // Loading and error states
    const [isUploading, setIsUploading] = useState(false);
    const [isParsingComplete, setIsParsingComplete] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [parseProgress, setParseProgress] = useState(0);
    const [error, setError] = useState(null);

    /**
     * Upload and parse resume file
     * @param {File} file Resume file to parse
     * @returns {Promise<Object>} Parsed resume data
     */
    const uploadAndParseResume = useCallback(async (file) => {
        if (!file) {
            setError('No file selected');
            return null;
        }

        // Check file type
        const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!validTypes.includes(file.type)) {
            setError('Invalid file type. Please upload PDF or Word document');
            return null;
        }

        // Check file size (max 5MB)
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
            setError('File size exceeds 5MB limit');
            return null;
        }

        setIsUploading(true);
        setError(null);
        setUploadProgress(0);
        setParseProgress(0);

        try {
            // Create form data for file upload
            const formData = new FormData();
            formData.append('resume', file);

            // Track upload progress
            const onProgress = (progressEvent) => {
                const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                setUploadProgress(percentCompleted);
            };

            // Start parsing with progress simulation
            const parseProgressInterval = setInterval(() => {
                setParseProgress((prev) => {
                    if (prev >= 90) {
                        clearInterval(parseProgressInterval);
                        return 90;
                    }
                    return prev + 5;
                });
            }, 300);

            // Upload and parse the resume
            const data = await resumeService.uploadAndParseResume(formData, onProgress);

            // Clear progress interval
            clearInterval(parseProgressInterval);
            setParseProgress(100);

            // Update state with parsed data
            setResumeData(data);
            setExtractedSkills(data.skills || []);
            setExtractedExperience(data.experience || []);
            setExtractedProjects(data.projects || []);
            setIsParsingComplete(true);

            return data;
        } catch (err) {
            setError(err.message || 'Error parsing resume');
            console.error('Resume parsing error:', err);
            return null;
        } finally {
            setIsUploading(false);
        }
    }, []);

    /**
     * Extract domain-specific questions from resume
     * @param {string} domain Interview domain
     * @returns {Promise<Array>} Generated interview questions
     */
    const generateQuestionsFromResume = useCallback(async (domain) => {
        if (!resumeData || !resumeData.id) {
            setError('No resume data available');
            return [];
        }

        try {
            const questions = await resumeService.generateQuestions(resumeData.id, domain);
            return questions;
        } catch (err) {
            setError(err.message || 'Error generating questions from resume');
            console.error('Question generation error:', err);
            return [];
        }
    }, [resumeData]);

    /**
     * Analyze how well the resume matches a specific job role
     * @param {string} jobRole Target job role
     * @returns {Promise<Object>} Resume analysis results
     */
    const analyzeResumeForRole = useCallback(async (jobRole) => {
        if (!resumeData || !resumeData.id) {
            setError('No resume data available');
            return null;
        }

        try {
            const analysis = await resumeService.analyzeResumeForRole(resumeData.id, jobRole);
            return analysis;
        } catch (err) {
            setError(err.message || 'Error analyzing resume for job role');
            console.error('Resume analysis error:', err);
            return null;
        }
    }, [resumeData]);

    /**
     * Get improvement suggestions for the resume
     * @returns {Promise<Object>} Resume improvement suggestions
     */
    const getResumeSuggestions = useCallback(async () => {
        if (!resumeData || !resumeData.id) {
            setError('No resume data available');
            return null;
        }

        try {
            const suggestions = await resumeService.getResumeSuggestions(resumeData.id);
            return suggestions;
        } catch (err) {
            setError(err.message || 'Error getting resume suggestions');
            console.error('Resume suggestions error:', err);
            return null;
        }
    }, [resumeData]);

    /**
     * Reset all resume state
     */
    const resetResumeData = useCallback(() => {
        setResumeData(null);
        setExtractedSkills([]);
        setExtractedExperience([]);
        setExtractedProjects([]);
        setIsParsingComplete(false);
        setUploadProgress(0);
        setParseProgress(0);
        setError(null);
    }, []);

    return {
        // Resume data
        resumeData,
        extractedSkills,
        extractedExperience,
        extractedProjects,

        // Status
        isUploading,
        isParsingComplete,
        uploadProgress,
        parseProgress,
        error,

        // Methods
        uploadAndParseResume,
        generateQuestionsFromResume,
        analyzeResumeForRole,
        getResumeSuggestions,
        resetResumeData
    };
};

export default useResumeParsing;
