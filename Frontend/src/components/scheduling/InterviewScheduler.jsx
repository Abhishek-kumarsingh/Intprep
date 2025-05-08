import React, { useState, useContext, useEffect } from 'react';
import { InterviewContext } from '../../contexts/InterviewContext';
import Calendar from './Calendar';
import Button from '../common/Button';
import ReminderSetting from './ReminderSetting';

/**
 * Interview Scheduler Component
 * Allows users to schedule new interviews or follow-ups
 * @param {Object} props Component props
 * @param {string} [props.type='new'] Type of interview ('new' or 'follow-up')
 * @param {string} [props.feedbackId] ID of feedback for follow-up interviews
 * @param {Function} props.onScheduled Callback when interview is successfully scheduled
 */
const InterviewScheduler = ({
    type = 'new',
    feedbackId,
    onScheduled
}) => {
    const { selectedDomain } = useContext(InterviewContext);

    // Local state
    const [selectedDate, setSelectedDate] = useState(null);
    const [domain, setDomain] = useState(selectedDomain || '');
    const [language, setLanguage] = useState('english');
    const [reminders, setReminders] = useState([
        { type: 'email', enabled: true, time: 24 } // Default: email reminder 24 hours before
    ]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [bookedSlots, setBookedSlots] = useState([]);

    // Available domains for interviews
    const domains = [
        { id: 'frontend', name: 'Frontend Development' },
        { id: 'backend', name: 'Backend Development' },
        { id: 'devops', name: 'DevOps' },
        { id: 'ui_ux', name: 'UI/UX Design' },
        { id: 'cybersecurity', name: 'Cybersecurity' },
        { id: 'data_science', name: 'Data Science' },
        { id: 'mobile', name: 'Mobile Development' },
        { id: 'qa', name: 'Quality Assurance' },
    ];

    // Available languages for interviews
    const languages = [
        { id: 'english', name: 'English' },
        { id: 'hindi', name: 'Hindi' },
        { id: 'spanish', name: 'Spanish' },
        { id: 'german', name: 'German' },
        { id: 'french', name: 'French' },
    ];

    /**
     * Load booked slots on component mount
     */
    useEffect(() => {
        const fetchBookedSlots = async () => {
            try {
                // Simulate API call to get booked slots
                const response = await new Promise(resolve => {
                    setTimeout(() => {
                        resolve([
                            new Date(new Date().setHours(10, 0, 0, 0)),
                            new Date(new Date().setHours(14, 30, 0, 0)),
                            new Date(new Date().setDate(new Date().getDate() + 1)),
                        ]);
                    }, 500);
                });

                setBookedSlots(response);
            } catch (err) {
                console.error('Error loading booked slots:', err);
            }
        };

        fetchBookedSlots();
    }, []);

    /**
     * Handle date selection from calendar
     * @param {Date} date Selected date and time
     */
    const handleDateSelected = (date) => {
        setSelectedDate(date);
    };

    /**
     * Handle domain selection change
     * @param {Object} e Change event
     */
    const handleDomainChange = (e) => {
        setDomain(e.target.value);
    };

    /**
     * Handle language selection change
     * @param {Object} e Change event
     */
    const handleLanguageChange = (e) => {
        setLanguage(e.target.value);
    };

    /**
     * Update reminders configuration
     * @param {Array} updatedReminders Updated reminders array
     */
    const handleReminderUpdate = (updatedReminders) => {
        setReminders(updatedReminders);
    };

    /**
     * Schedule the interview with selected parameters
     */
    const handleScheduleInterview = async () => {
        if (!selectedDate) {
            setError('Please select a date and time for your interview');
            return;
        }

        if (type === 'new' && !domain) {
            setError('Please select a domain for your interview');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Simulate API call to schedule interview
            await new Promise(resolve => setTimeout(resolve, 1000));

            const scheduledInterview = {
                id: 'interview-' + Math.random().toString(36).substr(2, 9),
                date: selectedDate,
                type: type,
                domain: domain,
                language: language,
                reminders: reminders,
                feedbackId: type === 'follow-up' ? feedbackId : null,
            };

            setSuccess(true);

            if (onScheduled) {
                onScheduled(scheduledInterview);
            }
        } catch (err) {
            console.error('Error scheduling interview:', err);
            setError('Failed to schedule interview. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            {!success ? (
                <>
                    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">
                            {type === 'follow-up' ? 'Schedule Follow-up Interview' : 'Schedule New Interview'}
                        </h2>

                        <p className="text-gray-600 mb-6">
                            {type === 'follow-up'
                                ? 'Schedule a follow-up interview to track your progress and improvement.'
                                : 'Select a time for your AI interview session that works best for you.'}
                        </p>

                        {/* Domain and Language Selection (only for new interviews) */}
                        {type === 'new' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label className="block text-gray-700 text-sm font-bold mb-2">
                                        Interview Domain
                                    </label>
                                    <select
                                        value={domain}
                                        onChange={handleDomainChange}
                                        className="block w-full bg-white border border-gray-300 rounded-md py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    >
                                        <option value="">Select a domain</option>
                                        {domains.map((item) => (
                                            <option key={item.id} value={item.id}>
                                                {item.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-gray-700 text-sm font-bold mb-2">
                                        Interview Language
                                    </label>
                                    <select
                                        value={language}
                                        onChange={handleLanguageChange}
                                        className="block w-full bg-white border border-gray-300 rounded-md py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    >
                                        {languages.map((lang) => (
                                            <option key={lang.id} value={lang.id}>
                                                {lang.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Calendar for Date/Time Selection */}
                    <Calendar
                        onDateSelected={handleDateSelected}
                        bookedSlots={bookedSlots}
                        selectedDate={selectedDate}
                    />

                    {/* Reminder Settings */}
                    <div className="bg-white rounded-lg shadow-md p-6 mt-6">
                        <ReminderSetting
                            reminders={reminders}
                            onUpdate={handleReminderUpdate}
                        />
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mt-4 bg-red-50 border border-red-200 text-red-800 rounded-md p-4">
                            <div className="flex">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5 mr-2"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                                {error}
                            </div>
                        </div>
                    )}

                    {/* Schedule Button */}
                    <div className="mt-6 flex justify-end">
                        <Button
                            variant="primary"
                            onClick={handleScheduleInterview}
                            isLoading={loading}
                            disabled={!selectedDate || (type === 'new' && !domain) || loading}
                        >
                            {loading ? 'Scheduling...' : 'Schedule Interview'}
                        </Button>
                    </div>
                </>
            ) : (
                <div className="bg-white rounded-lg shadow-md p-8 text-center">
                    <div className="rounded-full bg-green-100 p-3 mx-auto w-16 h-16 flex items-center justify-center mb-6">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-8 w-8 text-green-600"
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

                    <h2 className="text-2xl font-bold text-gray-800 mb-2">
                        Interview Scheduled!
                    </h2>

                    <p className="text-gray-600 mb-6">
                        Your interview has been successfully scheduled for:
                    </p>

                    <div className="bg-indigo-50 rounded-lg p-4 mb-6 inline-block">
                        <div className="flex items-center text-indigo-800 font-medium">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5 mr-2"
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
                            {selectedDate.toLocaleDateString(undefined, {
                                weekday: 'long',
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric'
                            })}{' '}
                            at{' '}
                            {selectedDate.toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </div>
                    </div>

                    <p className="text-gray-600 mb-6">
                        We've added this to your calendar and set up your reminders.
                        <br />
                        Please be ready 5 minutes before the scheduled time.
                    </p>

                    <div className="flex justify-center space-x-4">
                        <Button
                            variant="outline"
                            onClick={() => window.location.href = '/dashboard'}
                        >
                            Go to Dashboard
                        </Button>

                        <Button
                            variant="primary"
                            onClick={() => {
                                // Reset the form for a new booking
                                setSelectedDate(null);
                                setSuccess(false);
                            }}
                        >
                            Schedule Another
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InterviewScheduler;