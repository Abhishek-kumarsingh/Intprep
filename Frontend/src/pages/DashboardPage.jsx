import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { InterviewContext } from '../contexts/InterviewContext';
import { FeedbackContext } from '../contexts/FeedbackContext';
import Button from '../components/common/Button';

/**
 * Dashboard Page Component
 * User dashboard showing interviews, feedback, and progress
 */
const DashboardPage = () => {
    const { user } = useContext(AuthContext);
    const { loadInterviewHistory, interviewHistory } = useContext(InterviewContext);
    const { loadFeedbackHistory, feedbackHistory, trackProgressOverTime } = useContext(FeedbackContext);

    // Local state
    const [isLoading, setIsLoading] = useState(true);
    const [progressData, setProgressData] = useState(null);
    const [upcomingInterviews, setUpcomingInterviews] = useState([]);
    const [activeTab, setActiveTab] = useState('overview');

    /**
     * Load dashboard data when component mounts
     */
    useEffect(() => {
        const loadDashboardData = async () => {
            setIsLoading(true);

            try {
                // Load all required data
                await Promise.all([
                    loadInterviewHistory(),
                    loadFeedbackHistory()
                ]);

                // Load progress data if user exists
                if (user?.id) {
                    const progress = await trackProgressOverTime(user.id);
                    setProgressData(progress);
                }

                // Filter upcoming interviews
                const now = new Date();
                const upcoming = interviewHistory
                    .filter(interview => new Date(interview.scheduledAt) > now)
                    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));

                setUpcomingInterviews(upcoming);
            } catch (err) {
                console.error('Error loading dashboard data:', err);
            } finally {
                setIsLoading(false);
            }
        };

        loadDashboardData();
    }, [loadInterviewHistory, loadFeedbackHistory, trackProgressOverTime, user?.id]);

    /**
     * Format date for display
     * @param {string|Date} dateString Date to format
     * @returns {string} Formatted date string
     */
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';

        const date = new Date(dateString);
        return date.toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    /**
     * Format date and time for display
     * @param {string|Date} dateString Date to format
     * @returns {string} Formatted date and time string
     */
    const formatDateTime = (dateString) => {
        if (!dateString) return 'N/A';

        const date = new Date(dateString);
        return `${date.toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric'
        })} at ${date.toLocaleTimeString(undefined, {
            hour: '2-digit',
            minute: '2-digit'
        })}`;
    };

    /**
     * Get badge color based on interview status
     * @param {string} status Interview status
     * @returns {string} CSS class names
     */
    const getStatusBadgeClass = (status) => {
        switch (status?.toLowerCase()) {
            case 'completed':
                return 'bg-green-100 text-green-800';
            case 'scheduled':
                return 'bg-blue-100 text-blue-800';
            case 'in_progress':
            case 'in-progress':
                return 'bg-yellow-100 text-yellow-800';
            case 'cancelled':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    /**
     * Get tab class name based on active state
     * @param {string} tab Tab identifier
     * @returns {string} CSS class names
     */
    const getTabClass = (tab) => {
        return activeTab === tab
            ? 'border-indigo-500 text-indigo-600 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm'
            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm';
    };

    /**
     * Render loading state
     */
    const renderLoading = () => (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent"></div>
        </div>
    );

    return (
        <div className="bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Header */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div className="mb-4 md:mb-0">
                            <h1 className="text-2xl font-bold text-gray-800">
                                Welcome, {user?.name || 'User'}
                            </h1>
                            <p className="text-gray-600">
                                Track your progress and manage your interview practice.
                            </p>
                        </div>
                        <div className="flex space-x-3">
                            <Link to="/interview">
                                <Button variant="primary">
                                    New Interview
                                </Button>
                            </Link>
                            <Link to="/scheduling">
                                <Button variant="outline">
                                    Schedule Interview
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200 mb-8">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        <button
                            className={getTabClass('overview')}
                            onClick={() => setActiveTab('overview')}
                        >
                            Overview
                        </button>
                        <button
                            className={getTabClass('interviews')}
                            onClick={() => setActiveTab('interviews')}
                        >
                            Interview History
                        </button>
                        <button
                            className={getTabClass('feedback')}
                            onClick={() => setActiveTab('feedback')}
                        >
                            Feedback & Progress
                        </button>
                    </nav>
                </div>

                {isLoading ? (
                    renderLoading()
                ) : (
                    <>
                        {/* Overview Tab */}
                        <div className={activeTab === 'overview' ? 'block' : 'hidden'}>
                            {/* Stats */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                <div className="bg-white rounded-lg shadow-md p-6">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-sm font-medium text-gray-600">
                                                Total Interviews
                                            </p>
                                            <p className="mt-1 text-3xl font-semibold text-gray-900">
                                                {interviewHistory?.length || 0}
                                            </p>
                                        </div>
                                        <div className="bg-indigo-100 p-2 rounded-md">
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
                                                    d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"
                                                />
                                            </svg>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-lg shadow-md p-6">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-sm font-medium text-gray-600">
                                                Upcoming Interviews
                                            </p>
                                            <p className="mt-1 text-3xl font-semibold text-gray-900">
                                                {upcomingInterviews?.length || 0}
                                            </p>
                                        </div>
                                        <div className="bg-green-100 p-2 rounded-md">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="h-6 w-6 text-green-600"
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
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-lg shadow-md p-6">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-sm font-medium text-gray-600">
                                                Average Score
                                            </p>
                                            <p className="mt-1 text-3xl font-semibold text-gray-900">
                                                {progressData?.averageScore || 'N/A'}%
                                            </p>
                                        </div>
                                        <div className="bg-blue-100 p-2 rounded-md">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="h-6 w-6 text-blue-600"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                                                />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Upcoming Interviews */}
                            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                                    Upcoming Interviews
                                </h2>

                                {upcomingInterviews.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Date & Time
                                                    </th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Domain
                                                    </th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Type
                                                    </th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {upcomingInterviews.map((interview) => (
                                                    <tr key={interview.id}>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {formatDateTime(interview.scheduledAt)}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm text-gray-900">
                                                                {interview.domain}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                                {interview.type === 'follow-up' ? 'Follow-up' : 'Standard'}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                            <Link
                                                                to={`/interview/${interview.id}`}
                                                                className="text-indigo-600 hover:text-indigo-900 mr-3"
                                                            >
                                                                Start
                                                            </Link>
                                                            <button className="text-red-600 hover:text-red-900">
                                                                Cancel
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="text-center py-6">
                                        <p className="text-gray-500">No upcoming interviews scheduled.</p>
                                        <Link to="/scheduling" className="mt-2 inline-flex text-indigo-600 hover:text-indigo-800">
                                            Schedule an interview
                                        </Link>
                                    </div>
                                )}
                            </div>

                            {/* Recent Progress */}
                            <div className="bg-white rounded-lg shadow-md p-6">
                                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                                    Your Recent Progress
                                </h2>

                                {progressData ? (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {/* Technical Skills Progress */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h3 className="text-md font-medium text-gray-800 mb-3">
                                                Technical Skills
                                            </h3>
                                            <div className="flex items-center mb-1">
                                                <div className="text-xl font-bold mr-2">
                                                    {progressData.technicalScore}%
                                                </div>
                                                {progressData.technicalTrend > 0 ? (
                                                    <span className="text-green-600 text-sm flex items-center">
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
                                                                d="M5 15l7-7 7 7"
                                                            />
                                                        </svg>
                                                        {progressData.technicalTrend}%
                                                    </span>
                                                ) : progressData.technicalTrend < 0 ? (
                                                    <span className="text-red-600 text-sm flex items-center">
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
                                                                d="M19 9l-7 7-7-7"
                                                            />
                                                        </svg>
                                                        {Math.abs(progressData.technicalTrend)}%
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-600 text-sm">No change</span>
                                                )}
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                                                <div
                                                    className="bg-blue-600 h-2.5 rounded-full"
                                                    style={{ width: `${progressData.technicalScore}%` }}
                                                ></div>
                                            </div>
                                        </div>

                                        {/* Communication Skills Progress */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h3 className="text-md font-medium text-gray-800 mb-3">
                                                Communication
                                            </h3>
                                            <div className="flex items-center mb-1">
                                                <div className="text-xl font-bold mr-2">
                                                    {progressData.communicationScore}%
                                                </div>
                                                {progressData.communicationTrend > 0 ? (
                                                    <span className="text-green-600 text-sm flex items-center">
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
                                                                d="M5 15l7-7 7 7"
                                                            />
                                                        </svg>
                                                        {progressData.communicationTrend}%
                                                    </span>
                                                ) : progressData.communicationTrend < 0 ? (
                                                    <span className="text-red-600 text-sm flex items-center">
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
                                                                d="M19 9l-7 7-7-7"
                                                            />
                                                        </svg>
                                                        {Math.abs(progressData.communicationTrend)}%
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-600 text-sm">No change</span>
                                                )}
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                                                <div
                                                    className="bg-purple-600 h-2.5 rounded-full"
                                                    style={{ width: `${progressData.communicationScore}%` }}
                                                ></div>
                                            </div>
                                        </div>

                                        {/* English Skills Progress */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h3 className="text-md font-medium text-gray-800 mb-3">
                                                English Proficiency
                                            </h3>
                                            <div className="flex items-center mb-1">
                                                <div className="text-xl font-bold mr-2">
                                                    {progressData.englishProficiencyScore}%
                                                </div>
                                                {progressData.englishProficiencyTrend > 0 ? (
                                                    <span className="text-green-600 text-sm flex items-center">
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
                                                                d="M5 15l7-7 7 7"
                                                            />
                                                        </svg>
                                                        {progressData.englishProficiencyTrend}%
                                                    </span>
                                                ) : progressData.englishProficiencyTrend < 0 ? (
                                                    <span className="text-red-600 text-sm flex items-center">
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
                                                                d="M19 9l-7 7-7-7"
                                                            />
                                                        </svg>
                                                        {Math.abs(progressData.englishProficiencyTrend)}%
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-600 text-sm">No change</span>
                                                )}
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                                                <div
                                                    className="bg-green-600 h-2.5 rounded-full"
                                                    style={{ width: `${progressData.englishProficiencyScore}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-6">
                                        <p className="text-gray-500">
                                            Complete at least two interviews to see your progress.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Interviews Tab */}
                        <div className={activeTab === 'interviews' ? 'block' : 'hidden'}>
                            <div className="bg-white rounded-lg shadow-md p-6">
                                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                                    Your Interview History
                                </h2>

                                {interviewHistory && interviewHistory.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Date
                                                    </th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Domain
                                                    </th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Status
                                                    </th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Score
                                                    </th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {interviewHistory.map((interview) => (
                                                    <tr key={interview.id}>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {formatDate(interview.completedAt || interview.scheduledAt)}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm text-gray-900">
                                                                {interview.domain}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(interview.status)}`}>
                                                            {interview.status}
                                                        </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm text-gray-900">
                                                                {interview.score ? `${interview.score}%` : 'N/A'}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                            {interview.status === 'completed' ? (
                                                                <Link
                                                                    to={`/feedback/${interview.id}`}
                                                                    className="text-indigo-600 hover:text-indigo-900 mr-3"
                                                                >
                                                                    View Feedback
                                                                </Link>
                                                            ) : interview.status === 'scheduled' ? (
                                                                <Link
                                                                    to={`/interview/${interview.id}`}
                                                                    className="text-indigo-600 hover:text-indigo-900 mr-3"
                                                                >
                                                                    Start Interview
                                                                </Link>
                                                            ) : null}

                                                            {interview.status !== 'completed' && (
                                                                <button
                                                                    className="text-red-600 hover:text-red-900"
                                                                    onClick={() => {/* Handle cancel */ }}
                                                                >
                                                                    Cancel
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="text-center py-6">
                                        <p className="text-gray-500">No interview history found.</p>
                                        <Link to="/interview" className="mt-2 inline-flex text-indigo-600 hover:text-indigo-800">
                                            Take your first interview
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Feedback & Progress Tab */}
                        <div className={activeTab === 'feedback' ? 'block' : 'hidden'}>
                            {/* Progress Chart */}
                            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                                    Your Progress Over Time
                                </h2>

                                {progressData?.history?.length > 1 ? (
                                    <div className="h-64">
                                        {/* This would be a chart component in real implementation */}
                                        <div className="h-full bg-gray-100 flex items-center justify-center">
                                            <p className="text-gray-500">
                                                Progress chart visualization would be here
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-6">
                                        <p className="text-gray-500">
                                            Complete more interviews to see your progress over time.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Skill Breakdown */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                {/* Technical Skills */}
                                <div className="bg-white rounded-lg shadow-md p-6">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                        Technical Skills Breakdown
                                    </h3>

                                    {progressData?.technicalSkills ? (
                                        <div className="space-y-4">
                                            {progressData.technicalSkills.map((skill, index) => (
                                                <div key={index}>
                                                    <div className="flex justify-between mb-1">
                                                        <span className="text-sm font-medium text-gray-700">
                                                            {skill.name}
                                                        </span>
                                                        <span className="text-sm font-medium text-gray-700">
                                                            {skill.score}%
                                                        </span>
                                                    </div>
                                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                                        <div
                                                            className="bg-indigo-600 h-2.5 rounded-full"
                                                            style={{ width: `${skill.score}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-gray-500 text-center py-4">
                                            No technical skills data available yet.
                                        </p>
                                    )}
                                </div>

                                {/* Communication Skills */}
                                <div className="bg-white rounded-lg shadow-md p-6">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                        Communication Skills Breakdown
                                    </h3>

                                    {progressData?.communicationSkills ? (
                                        <div className="space-y-4">
                                            {progressData.communicationSkills.map((skill, index) => (
                                                <div key={index}>
                                                    <div className="flex justify-between mb-1">
                                                        <span className="text-sm font-medium text-gray-700">
                                                            {skill.name}
                                                        </span>
                                                        <span className="text-sm font-medium text-gray-700">
                                                            {skill.score}%
                                                        </span>
                                                    </div>
                                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                                        <div
                                                            className={`${skill.name === 'Pronunciation' ? 'bg-red-500' :
                                                                skill.name === 'Fluency' ? 'bg-yellow-500' :
                                                                    skill.name === 'Grammar' ? 'bg-green-500' :
                                                                        'bg-blue-500'
                                                                } h-2.5 rounded-full`}
                                                            style={{ width: `${skill.score}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-gray-500 text-center py-4">
                                            No communication skills data available yet.
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Recent Feedback */}
                            <div className="bg-white rounded-lg shadow-md p-6">
                                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                                    Recent Feedback
                                </h2>

                                {feedbackHistory && feedbackHistory.length > 0 ? (
                                    <div className="space-y-6">
                                        {feedbackHistory.slice(0, 3).map((feedback) => (
                                            <div key={feedback.id} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                                                <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-3">
                                                    <div>
                                                        <h4 className="text-md font-medium text-gray-900">
                                                            {feedback.interviewDomain} Interview
                                                        </h4>
                                                        <p className="text-sm text-gray-500">
                                                            {formatDate(feedback.createdAt)}
                                                        </p>
                                                    </div>
                                                    <div className="mt-2 md:mt-0 flex items-center">
                                                        <div className={`text-lg font-bold ${feedback.overallScore >= 80 ? 'text-green-600' :
                                                            feedback.overallScore >= 60 ? 'text-yellow-600' :
                                                                'text-red-600'
                                                            }`}>
                                                            {feedback.overallScore}%
                                                        </div>
                                                        <span className="mx-3 text-gray-300">|</span>
                                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                            CEFR: {feedback.englishLevel || 'N/A'}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                                                    <div>
                                                        <p className="text-xs font-medium text-gray-500 mb-1">
                                                            Technical
                                                        </p>
                                                        <div className="flex items-center">
                                                            <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                                                                <div
                                                                    className="bg-indigo-600 h-2 rounded-full"
                                                                    style={{ width: `${feedback.technicalScore}%` }}
                                                                ></div>
                                                            </div>
                                                            <span className="text-xs font-medium text-gray-700">
                                                                {feedback.technicalScore}%
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <p className="text-xs font-medium text-gray-500 mb-1">
                                                            Communication
                                                        </p>
                                                        <div className="flex items-center">
                                                            <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                                                                <div
                                                                    className="bg-purple-600 h-2 rounded-full"
                                                                    style={{ width: `${feedback.communicationScore}%` }}
                                                                ></div>
                                                            </div>
                                                            <span className="text-xs font-medium text-gray-700">
                                                                {feedback.communicationScore}%
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <p className="text-xs font-medium text-gray-500 mb-1">
                                                            English
                                                        </p>
                                                        <div className="flex items-center">
                                                            <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                                                                <div
                                                                    className="bg-green-600 h-2 rounded-full"
                                                                    style={{ width: `${feedback.englishProficiencyScore}%` }}
                                                                ></div>
                                                            </div>
                                                            <span className="text-xs font-medium text-gray-700">
                                                                {feedback.englishProficiencyScore}%
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Key highlights */}
                                                <div className="mt-3">
                                                    <p className="text-xs font-medium text-gray-500 mb-2">
                                                        Key Highlights:
                                                    </p>
                                                    <ul className="text-sm text-gray-700 space-y-1">
                                                        {feedback.highlightPoints?.slice(0, 2).map((point, index) => (
                                                            <li key={index} className="flex items-start">
                                                                <span className="text-indigo-500 mr-2">•</span>
                                                                {point}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                <div className="mt-3 flex justify-end">
                                                    <Link
                                                        to={`/feedback/${feedback.interviewId}`}
                                                        className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center"
                                                    >
                                                        View Full Feedback
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            className="h-4 w-4 ml-1"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={2}
                                                                d="M9 5l7 7-7 7"
                                                            />
                                                        </svg>
                                                    </Link>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-6">
                                        <p className="text-gray-500">No feedback history found.</p>
                                    </div>
                                )}

                                {feedbackHistory && feedbackHistory.length > 3 && (
                                    <div className="mt-6 text-center">
                                        <Button variant="outline">View All Feedback</Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default DashboardPage;
