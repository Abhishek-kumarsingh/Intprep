import React, { useState, useRef, useContext } from 'react';
import { InterviewContext } from '../../contexts/InterviewContext';
import { resumeService } from '../../services/resumeService';
import Button from '../common/Button';

/**
 * Resume Uploader Component
 * Allows users to upload and parse their resume for personalized interviews
 * @param {Object} props Component props
 * @param {Function} props.onResumeUploaded Callback when resume is successfully uploaded and parsed
 */
const ResumeUploader = ({ onResumeUploaded }) => {
    const { setResumeData } = useContext(InterviewContext);

    // State for file and upload process
    const [file, setFile] = useState(null);
    const [fileName, setFileName] = useState('');
    const [uploading, setUploading] = useState(false);
    const [parseProgress, setParseProgress] = useState(0);
    const [error, setError] = useState(null);
    const [dragActive, setDragActive] = useState(false);

    // Reference to file input element
    const fileInputRef = useRef(null);

    /**
     * Handle file selection from input
     * @param {Object} e Change event
     */
    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        handleSelectedFile(selectedFile);
    };

    /**
     * Process the selected file
     * @param {File} selectedFile The file object to process
     */
    const handleSelectedFile = (selectedFile) => {
        if (!selectedFile) return;

        // Check file type (PDF, DOCX, etc.)
        const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

        if (!validTypes.includes(selectedFile.type)) {
            setError('Please upload a PDF or Word document (.pdf, .doc, .docx)');
            return;
        }

        // Check file size (max 5MB)
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (selectedFile.size > maxSize) {
            setError('File size exceeds 5MB limit');
            return;
        }

        // Update state with selected file
        setFile(selectedFile);
        setFileName(selectedFile.name);
        setError(null);
    };

    /**
     * Handle file drag events
     * @param {Object} e Drag event
     * @param {string} type Event type ('dragenter', 'dragleave', 'dragover', 'drop')
     */
    const handleDrag = (e, type) => {
        e.preventDefault();
        e.stopPropagation();

        if (type === 'dragenter' || type === 'dragover') {
            setDragActive(true);
        } else if (type === 'dragleave') {
            setDragActive(false);
        } else if (type === 'drop') {
            setDragActive(false);
            const droppedFile = e.dataTransfer.files[0];
            handleSelectedFile(droppedFile);
        }
    };

    /**
     * Trigger file input click
     */
    const handleButtonClick = () => {
        fileInputRef.current.click();
    };

    /**
     * Upload and parse the resume
     */
    const handleUpload = async () => {
        if (!file) {
            setError('Please select a file to upload');
            return;
        }

        setUploading(true);
        setError(null);

        try {
            // Create form data for file upload
            const formData = new FormData();
            formData.append('resume', file);

            // Simulate progress for better UX
            const progressInterval = setInterval(() => {
                setParseProgress((prevProgress) => {
                    const newProgress = prevProgress + 10;
                    return newProgress > 90 ? 90 : newProgress;
                });
            }, 500);

            // Upload and parse resume
            const resumeData = await resumeService.uploadAndParseResume(formData);

            // Clear progress interval
            clearInterval(progressInterval);
            setParseProgress(100);

            // Update context with resume data
            setResumeData(resumeData);

            // Call callback if provided
            if (onResumeUploaded) {
                onResumeUploaded(resumeData);
            }
        } catch (err) {
            setError(err.message || 'Failed to upload and parse resume');
            console.error('Resume upload error:', err);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Upload Your Resume
            </h2>
            <p className="text-gray-600 mb-6">
                Upload your resume to get personalized interview questions based on your skills and experience.
                We support PDF and Word documents (.pdf, .doc, .docx).
            </p>

            {/* Drop zone for file upload */}
            <div
                className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer mb-4
          ${dragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400'}
          ${error ? 'border-red-300' : ''}
        `}
                onClick={handleButtonClick}
                onDragEnter={(e) => handleDrag(e, 'dragenter')}
                onDragLeave={(e) => handleDrag(e, 'dragleave')}
                onDragOver={(e) => handleDrag(e, 'dragover')}
                onDrop={(e) => handleDrag(e, 'drop')}
            >
                {!file ? (
                    <>
                        <svg
                            className="mx-auto h-12 w-12 text-gray-400"
                            stroke="currentColor"
                            fill="none"
                            viewBox="0 0 48 48"
                        >
                            <path
                                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H4m32-12a4 4 0 01-4 4H8m32-12a4 4 0 01-4 4H8"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                        <p className="mt-2 text-sm text-gray-600">
                            Drag and drop your resume file here, or click to select a file
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                            PDF, DOC, DOCX (Max 5MB)
                        </p>
                    </>
                ) : (
                    <>
                        <svg
                            className="mx-auto h-12 w-12 text-indigo-500"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                        </svg>
                        <p className="mt-2 text-sm font-medium text-indigo-600">
                            {fileName}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                            Click to change file
                        </p>
                    </>
                )}

                <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                />
            </div>

            {/* Error message */}
            {error && (
                <p className="text-sm text-red-500 mb-4">{error}</p>
            )}

            {/* Upload progress */}
            {uploading && (
                <div className="mb-4">
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div
                            className="bg-indigo-600 h-2.5 rounded-full"
                            style={{ width: `${parseProgress}%` }}
                        ></div>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                        {parseProgress < 100 ? 'Parsing resume...' : 'Resume parsed successfully!'}
                    </p>
                </div>
            )}

            {/* Action buttons */}
            <div className="flex justify-end space-x-3">
                <Button
                    variant="outline"
                    onClick={() => {
                        setFile(null);
                        setFileName('');
                        setError(null);
                    }}
                    disabled={!file || uploading}
                >
                    Clear
                </Button>

                <Button
                    variant="primary"
                    onClick={handleUpload}
                    disabled={!file || uploading}
                    isLoading={uploading}
                >
                    {uploading ? 'Processing...' : 'Upload & Analyze'}
                </Button>
            </div>
        </div>
    );
};

export default ResumeUploader;