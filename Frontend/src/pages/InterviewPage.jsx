import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { InterviewContext } from '../contexts/InterviewContext';
import { AuthContext } from '../contexts/AuthContext';

// Components
import DomainSelector from '../components/interview/DomainSelector';
import ResumeUploader from '../components/resume/ResumeUploader';
import VoiceInterface from '../components/interview/VoiceInterface';
import Button from '../components/common/Button';

/**
 * Interview Page Component
 * Main page for conducting AI interviews
 */
const InterviewPage = () => {
    const { domainId } = useParams();
    const navigate = useNavigate();

    const { user } = useContext(AuthContext);
    const {
        startInterview,
        currentInterview,
        interviewStatus,
        endInterview,
        selectedDomain,
        selectedLanguage,
        resumeData,
        setSelectedDomain
    } = useContext(InterviewContext);

    // Local state for interview flow
    const [step, setStep] = useState('domain-selection');
    const [isStarting, setIsStarting] = useState(false);
    const [error, setError] = useState(null);
    const [useResume, setUseResume] = useState(false);

    /**
     * Initialize with domain from URL if provided
     */
    useEffect(() => {
        if (domainId) {
            setSelectedDomain(domainId);
        }
    }, [domainId, setSelectedDomain]);

    /**
     * Update step when interview status changes
     */
    useEffect(() => {
        if (interviewStatus === 'in-progress') {
            setStep('interview');
        } else if (interviewStatus === 'completed') {
            navigate(`/feedback/${currentInterview.id}`);
        }
    }, [interviewStatus, currentInterview, navigate]);

    /**
     * Handle domain selection completion
     */
    const handleDomainSelected = () => {
        if (useResume) {
            setStep('resume-upload');
        } else {
            setStep('confirm');
        }
    };

    /**
     * Handle resume upload completion
     */
    const handleResumeUploaded = (data) => {
        setStep('confirm');
    };

    /**
     * Start the interview
     */
    const handleStartInterview = async () => {
        setIsStarting(true);
        setError(null);

        try {
            await startInterview({
                domain: selectedDomain,
                language: selectedLanguage,
                resumeData: useResume ? resumeData : null
            });

            setStep('interview');
        } catch (err) {
            console.error('Failed to start interview:', err);
            setError('Failed to start interview. Please try again.');
        } finally {
            setIsStarting(false);
        }
    };

    /**
     * Handle interview completion
     */
    const handleEndInterview = async () => {
        try {
            await endInterview();

            if (currentInterview) {
                navigate(`/feedback/${currentInterview.id}`);
            }
        } catch (err) {
            console.error('Error ending interview:', err);
        }
    };

    /**
     * Render current step content
     */
    const renderStepContent = () => {
        switch (step) {
            case 'domain-selection':
                return (
                    <>
                        <div className="mb-8">
                            <h1 className="text-3xl font-bold text-gray-800 mb-4">
                                Start Your AI Interview
                            </h1>
                            <p className="text-gray-600">
                                Choose your interview domain and settings to get started.
                            </p>
                        </div>

                        <DomainSelector onNextStep={handleDomainSelected} />

                        <div className="mt-6 bg-blue-50 rounded-lg p-4 border border-blue-100">
                            <div className="flex items-start">
                                <div className="flex-shrink-0">
                                    <svg
                                        className="h-5 w-5 text-blue-600"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </div>
                                <div className="ml-3 flex items-center">
                                    <input
                                        id="use-resume"
                                        type="checkbox"
                                        checked={useResume}
                                        onChange={(e) => setUseResume(e.target.checked)}
                                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                    />
                                    <label
                                        htmlFor="use-resume"
                                        className="ml-2 block text-sm text-blue-700"
                                    >
                                        Personalize this interview with my resume
                                    </label>
                                </div>
                            </div>
                        </div>
                    </>
                );

            case 'resume-upload':
                return (
                    <>
                        <div className="mb-8">
                            <h1 className="text-3xl font-bold text-gray-800 mb-4">
                                Upload Your Resume
                            </h1>
                            <p className="text-gray-600">
                                We'll analyze your resume to create personalized interview questions based on your experience and skills.
                            </p>
                        </div>

                        <ResumeUploader onResumeUploaded={handleResumeUploaded} />

                        <div className="mt-6 flex justify-between">
                            <Button
                                variant="outline"
                                onClick={() => setStep('domain-selection')}
                            >
                                Back
                            </Button>

                            <Button
                                variant="secondary"
                                onClick={() => setStep('confirm')}
                            >
                                Skip Resume Upload
                            </Button>
                        </div>
                    </>
                );

            case 'confirm':
                return (
                    <>
                        <div className="mb-8">
                            <h1 className="text-3xl font-bold text-gray-800 mb-4">
                                Ready to Start Your Interview
                            </h1>
                            <p className="text-gray-600">
                                Please review your interview settings before starting.
                            </p>
                        </div>

                        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                            <h2 className="text-xl font-semibold text-gray-800 mb-4">
                                Interview Settings
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-sm font-medium text-gray-500 mb-1">
                                        Domain
                                    </p>
                                    <p className="text-gray-800">
                                        {selectedDomain ? selectedDomain.charAt(0).toUpperCase() + selectedDomain.slice(1) : 'Not selected'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-medium text-gray-500 mb-1">
                                        Language
                                    </p>
                                    <p className="text-gray-800">
                                        {selectedLanguage ? selectedLanguage.charAt(0).toUpperCase() + selectedLanguage.slice(1) : 'English'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-medium text-gray-500 mb-1">
                                        Resume
                                    </p>
                                    <p className="text-gray-800">
                                        {resumeData ? 'Uploaded' : 'Not using resume'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-medium text-gray-500 mb-1">
                                        User
                                    </p>
                                    <p className="text-gray-800">
                                        {user ? user.name : 'Guest User'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-indigo-50 rounded-lg p-6 border border-indigo-100 mb-6">
                            <h3 className="text-lg font-semibold text-indigo-800 mb-3">
                                Important Information
                            </h3>

                            <ul className="space-y-2 text-gray-700">
                                <li className="flex items-start">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-5 w-5 text-indigo-600 mr-2 mt-0.5"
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
                                    This interview will be conducted using voice interaction. Please ensure your microphone is working.
                                </li>
                                <li className="flex items-start">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-5 w-5 text-indigo-600 mr-2 mt-0.5"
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
                                    The interview typically takes 15-20 minutes to complete.
                                </li>
                                <li className="flex items-start">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-5 w-5 text-indigo-600 mr-2 mt-0.5"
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
                                    You can end the interview at any time, but completing it will provide more comprehensive feedback.
                                </li>
                            </ul>
                        </div>

                        {error && (
                            <div className="bg-red-50 rounded-lg p-4 border border-red-200 text-red-800 mb-6">
                                {error}
                            </div>
                        )}

                        <div className="flex justify-between">
                            <Button
                                variant="outline"
                                onClick={() => setStep(useResume ? 'resume-upload' : 'domain-selection')}
                            >
                                Back
                            </Button>

                            <Button
                                variant="primary"
                                onClick={handleStartInterview}
                                isLoading={isStarting}
                                disabled={isStarting}
                            >
                                {isStarting ? 'Starting Interview...' : 'Start Interview'}
                            </Button>
                        </div>
                    </>
                );

            case 'interview':
                return (
                    <>
                        <div className="mb-8">
                            <h1 className="text-3xl font-bold text-gray-800 mb-4">
                                Interview in Progress
                            </h1>
                            <p className="text-gray-600">
                                Answer each question using your voice. Try to be clear and concise in your responses.
                            </p>
                        </div>

                        <VoiceInterface />

                        <div className="mt-6 flex justify-end">
                            <Button
                                variant="outline"
                                onClick={handleEndInterview}
                            >
                                End Interview
                            </Button>
                        </div>
                    </>
                );

            default:
                return <div>Loading...</div>;
        }
    };

    return (
        <div className="bg-gray-50 min-h-screen py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {renderStepContent()}
            </div>
        </div>
    );
};

export default InterviewPage;
