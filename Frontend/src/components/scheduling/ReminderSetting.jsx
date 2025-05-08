import React, { useState } from 'react';

/**
 * Reminder Setting Component
 * Allows users to configure interview reminders
 * @param {Object} props Component props
 * @param {Array} props.reminders Current reminder settings
 * @param {Function} props.onUpdate Callback when reminders are updated
 */
const ReminderSetting = ({ reminders = [], onUpdate }) => {
    const [reminderConfig, setReminderConfig] = useState(reminders);

    // Available reminder types
    const reminderTypes = [
        { id: 'email', name: 'Email' },
        { id: 'sms', name: 'SMS' },
        { id: 'push', name: 'Push Notification' },
    ];

    // Available reminder timing options
    const reminderTimes = [
        { value: 24, label: '24 hours before' },
        { value: 12, label: '12 hours before' },
        { value: 6, label: '6 hours before' },
        { value: 3, label: '3 hours before' },
        { value: 1, label: '1 hour before' },
        { value: 0.5, label: '30 minutes before' },
        { value: 0.25, label: '15 minutes before' },
    ];

    /**
     * Toggle a reminder on/off
     * @param {string} type Reminder type
     */
    const toggleReminder = (type) => {
        const updatedReminders = reminderConfig.map(reminder =>
            reminder.type === type ? { ...reminder, enabled: !reminder.enabled } : reminder
        );

        // If no reminder of this type exists, add it
        if (!reminderConfig.some(reminder => reminder.type === type)) {
            updatedReminders.push({
                type,
                enabled: true,
                time: 24 // Default to 24 hours
            });
        }

        setReminderConfig(updatedReminders);

        if (onUpdate) {
            onUpdate(updatedReminders);
        }
    };

    /**
     * Change reminder time
     * @param {string} type Reminder type
     * @param {number} time Time in hours before interview
     */
    const changeReminderTime = (type, time) => {
        const updatedReminders = reminderConfig.map(reminder =>
            reminder.type === type ? { ...reminder, time: parseFloat(time) } : reminder
        );

        setReminderConfig(updatedReminders);

        if (onUpdate) {
            onUpdate(updatedReminders);
        }
    };

    /**
     * Check if a reminder is enabled
     * @param {string} type Reminder type
     * @returns {boolean} True if reminder is enabled
     */
    const isEnabled = (type) => {
        const reminder = reminderConfig.find(r => r.type === type);
        return reminder ? reminder.enabled : false;
    };

    /**
     * Get reminder time for a specific type
     * @param {string} type Reminder type
     * @returns {number} Time in hours before interview
     */
    const getReminderTime = (type) => {
        const reminder = reminderConfig.find(r => r.type === type);
        return reminder ? reminder.time : 24;
    };

    return (
        <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
                Reminder Settings
            </h3>

            <p className="text-gray-600 mb-4">
                Configure reminders to make sure you don't miss your interview.
            </p>

            <div className="space-y-4">
                {reminderTypes.map((reminder) => (
                    <div key={reminder.id} className="flex items-center justify-between">
                        <div className="flex items-center">
                            <input
                                id={`reminder-${reminder.id}`}
                                type="checkbox"
                                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                checked={isEnabled(reminder.id)}
                                onChange={() => toggleReminder(reminder.id)}
                            />
                            <label
                                htmlFor={`reminder-${reminder.id}`}
                                className="ml-2 block text-gray-700"
                            >
                                {reminder.name} Reminder
                            </label>
                        </div>

                        {isEnabled(reminder.id) && (
                            <select
                                value={getReminderTime(reminder.id)}
                                onChange={(e) => changeReminderTime(reminder.id, e.target.value)}
                                className="ml-4 block bg-white border border-gray-300 rounded-md py-1.5 px-3 text-gray-700 text-sm leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                {reminderTimes.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>
                ))}
            </div>

            {reminderConfig.some(r => r.enabled) ? (
                <div className="mt-4 text-sm text-gray-600">
                    <p className="flex items-center">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4 mr-1 text-green-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                            />
                        </svg>
                        Reminders will be sent to your registered contact information.
                    </p>
                </div>
            ) : (
                <div className="mt-4 text-sm text-yellow-600 flex items-center">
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
                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                    </svg>
                    No reminders enabled. You may miss your interview.
                </div>
            )}
        </div>
    );
};

export default ReminderSetting;