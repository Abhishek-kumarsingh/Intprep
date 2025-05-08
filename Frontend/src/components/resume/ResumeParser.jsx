import React, { useState, useEffect } from 'react';
import { resumeService } from '../../services/resumeService';

/**
 * Resume Parser Component
 * Parses and displays resume data after upload
 * @param {Object} props Component props
 * @param {Object} props.resumeData Raw resume data from server
 * @param {Function} props.onParseComplete Callback when parsing is complete
 * @param {string} props.className Additional CSS classes
 */
const ResumeParser = ({
    resumeData,
    onParseComplete,
    className = ''
}) => {
    const [parsedData, setParsedData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    /**
     * Parse and organize resume data when component mounts
     */
    useEffect(() => {
        const parseResume = async () => {
            if (!resumeData) {
                setError('No resume data provided');
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            setError(null);

            try {
                // If the resumeData is already parsed, use it directly
                if (resumeData.skills || resumeData.parsedData) {
                    setParsedData(resumeData.parsedData || resumeData);
                    setIsLoading(false);

                    if (onParseComplete) {
                        onParseComplete(resumeData.parsedData || resumeData);
                    }
                    return;
                }

                // If we need to extract further data from the resume
                const extractedData = await resumeService.extractSkills(resumeData.id);
                setParsedData(extractedData);

                if (onParseComplete) {
                    onParseComplete(extractedData);
                }
            } catch (err) {
                console.error('Error parsing resume:', err);
                setError('Failed to parse resume data. Please try uploading again.');
            } finally {
                setIsLoading(false);
            }
        };

        parseResume();
    }, [resumeData, onParseComplete]);

    if (isLoading) {
        return (
            <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
                <div className="flex flex-col items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent"></div>
                    <p className="mt-4 text-gray-600">Analyzing resume...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg
                                className="h-5 w-5 text-red-400"
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                                    clipRule="evenodd"
                                />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <h3 className="text-sm font-medium text-red-800">
                                Error Parsing Resume
                            </h3>
                            <p className="mt-2 text-sm text-red-700">
                                {error}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!parsedData) {
        return null;
    }

    return (
        <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Resume Analysis
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Skills Section */}
                <div>
                    <h3 className="text-lg font-medium text-gray-800 mb-2">
                        Skills Detected
                    </h3>

                    <div className="bg-gray-50 rounded-lg p-4">
                        {parsedData.skills && parsedData.skills.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {parsedData.skills.map((skill, index) => (
                                    <span
                                        key={index}
                                        className="bg-indigo-100 text-indigo-800 text-sm font-medium px-2.5 py-0.5 rounded"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 italic">No skills detected</p>
                        )}
                    </div>
                </div>

                {/* Experience Section */}
                <div>
                    <h3 className="text-lg font-medium text-gray-800 mb-2">
                        Experience
                    </h3>

                    <div className="bg-gray-50 rounded-lg p-4">
                        {parsedData.experience && parsedData.experience.length > 0 ? (
                            <ul className="space-y-2">
                                {parsedData.experience.map((exp, index) => (
                                    <li key={index} className="text-gray-700">
                                        <div className="font-medium">{exp.title}</div>
                                        <div className="text-sm text-gray-600">{exp.company}</div>
                                        {exp.duration && (
                                            <div className="text-xs text-gray-500">{exp.duration}</div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-500 italic">No experience detected</p>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Education Section */}
                <div>
                    <h3 className="text-lg font-medium text-gray-800 mb-2">
                        Education
                    </h3>

                    <div className="bg-gray-50 rounded-lg p-4">
                        {parsedData.education && parsedData.education.length > 0 ? (
                            <ul className="space-y-2">
                                {parsedData.education.map((edu, index) => (
                                    <li key={index} className="text-gray-700">
                                        <div className="font-medium">{edu.degree}</div>
                                        <div className="text-sm text-gray-600">{edu.institution}</div>
                                        {edu.year && (
                                            <div className="text-xs text-gray-500">{edu.year}</div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-500 italic">No education details detected</p>
                        )}
                    </div>
                </div>

                {/* Projects Section */}
                <div>
                    <h3 className="text-lg font-medium text-gray-800 mb-2">
                        Projects
                    </h3>

                    <div className="bg-gray-50 rounded-lg p-4">
                        {parsedData.projects && parsedData.projects.length > 0 ? (
                            <ul className="space-y-2">
                                {parsedData.projects.map((project, index) => (
                                    <li key={index} className="text-gray-700">
                                        <div className="font-medium">{project.name}</div>
                                        {project.description && (
                                            <div className="text-sm text-gray-600">{project.description}</div>
                                        )}
                                        {project.technologies && (
                                            <div className="text-xs text-gray-500 mt-1">
                                                Technologies: {project.technologies.join(', ')}
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-500 italic">No projects detected</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Analysis Summary */}
            <div className="mt-6 bg-indigo-50 rounded-lg p-4 border border-indigo-100">
                <h3 className="text-lg font-medium text-indigo-800 mb-2">
                    Analysis Summary
                </h3>

                {parsedData.summary ? (
                    <p className="text-gray-700">{parsedData.summary}</p>
                ) : (
                    <div className="space-y-2">
                        <p className="text-gray-700">
                            Based on your resume, we've identified the following key points:
                        </p>
                        <ul className="list-disc pl-5 text-gray-700 space-y-1">
                            {parsedData.skills && parsedData.skills.length > 0 && (
                                <li>You have experience with {parsedData.skills.slice(0, 3).join(', ')}{parsedData.skills.length > 3 ? ' and other technologies' : ''}.</li>
                            )}
                            {parsedData.experience && parsedData.experience.length > 0 && (
                                <li>You have worked as a {parsedData.experience[0].title} at {parsedData.experience[0].company}.</li>
                            )}
                            {parsedData.education && parsedData.education.length > 0 && (
                                <li>You have a {parsedData.education[0].degree} from {parsedData.education[0].institution}.</li>
                            )}
                            {parsedData.projects && parsedData.projects.length > 0 && (
                                <li>You have worked on {parsedData.projects.length} project{parsedData.projects.length > 1 ? 's' : ''}, including {parsedData.projects[0].name}.</li>
                            )}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ResumeParser;
