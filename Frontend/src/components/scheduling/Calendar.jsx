import React, { useState, useEffect } from 'react';
import Button from '../common/Button';

/**
 * Calendar Component
 * Displays a calendar for scheduling interviews and follow-ups
 * @param {Object} props Component props
 * @param {Function} props.onDateSelected Callback when a date is selected
 * @param {Array} props.bookedSlots Array of already booked time slots
 * @param {Date} props.minDate Minimum selectable date (defaults to today)
 * @param {Date} props.maxDate Maximum selectable date
 * @param {Date} props.selectedDate Currently selected date
 */
const Calendar = ({
    onDateSelected,
    bookedSlots = [],
    minDate = new Date(),
    maxDate = new Date(new Date().setMonth(new Date().getMonth() + 3)),
    selectedDate = null,
}) => {
    // Current displayed month/year
    const [displayDate, setDisplayDate] = useState(
        selectedDate ? new Date(selectedDate) : new Date()
    );

    // Selected date and time
    const [selected, setSelected] = useState(selectedDate);
    const [selectedTime, setSelectedTime] = useState(null);

    // Available time slots for selected day
    const [availableSlots, setAvailableSlots] = useState([]);

    /**
     * Navigate to previous month
     */
    const prevMonth = () => {
        setDisplayDate(new Date(displayDate.getFullYear(), displayDate.getMonth() - 1, 1));
    };

    /**
     * Navigate to next month
     */
    const nextMonth = () => {
        setDisplayDate(new Date(displayDate.getFullYear(), displayDate.getMonth() + 1, 1));
    };

    /**
     * Get the month name from date
     * @param {Date} date Date object
     * @returns {string} Month name
     */
    const getMonthName = (date) => {
        return date.toLocaleString('default', { month: 'long' });
    };

    /**
     * Check if a date is today
     * @param {Date} date Date to check
     * @returns {boolean} True if date is today
     */
    const isToday = (date) => {
        const today = new Date();
        return (
            date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear()
        );
    };

    /**
     * Check if a date is selectable (not in the past and not beyond max date)
     * @param {Date} date Date to check
     * @returns {boolean} True if date is selectable
     */
    const isSelectable = (date) => {
        const today = new Date(minDate);
        today.setHours(0, 0, 0, 0);

        const maxDay = new Date(maxDate);
        maxDay.setHours(23, 59, 59, 999);

        return date >= today && date <= maxDay;
    };

    /**
     * Check if a date is selected
     * @param {Date} date Date to check
     * @returns {boolean} True if date is selected
     */
    const isSelectedDate = (date) => {
        return (
            selected &&
            date.getDate() === selected.getDate() &&
            date.getMonth() === selected.getMonth() &&
            date.getFullYear() === selected.getFullYear()
        );
    };

    /**
     * Get CSS class for a calendar day
     * @param {Date} date Date to get class for
     * @returns {string} CSS class names
     */
    const getDayClass = (date) => {
        let classes = 'h-10 w-10 rounded-full flex items-center justify-center';

        if (!isSelectable(date)) {
            return `${classes} text-gray-400 cursor-not-allowed`;
        }

        if (isSelectedDate(date)) {
            return `${classes} bg-indigo-600 text-white`;
        }

        if (isToday(date)) {
            return `${classes} bg-indigo-100 text-indigo-800 font-bold`;
        }

        return `${classes} hover:bg-indigo-100 cursor-pointer`;
    };

    /**
     * Handle date selection
     * @param {Date} date Selected date
     */
    const handleDateClick = (date) => {
        if (!isSelectable(date)) return;

        setSelected(date);
        setSelectedTime(null); // Clear selected time when changing date

        // Generate available time slots for the selected date
        generateTimeSlots(date);
    };

    /**
     * Generate calendar days for current month view
     * @returns {Array} Array of day objects
     */
    const generateDays = () => {
        const days = [];

        // Get first day of month and last day of month
        const firstDay = new Date(displayDate.getFullYear(), displayDate.getMonth(), 1);
        const lastDay = new Date(displayDate.getFullYear(), displayDate.getMonth() + 1, 0);

        // Get days from previous month to fill first week
        const firstDayOfWeek = firstDay.getDay(); // 0 = Sunday, 1 = Monday, etc.

        // Add days from previous month
        const prevMonthLastDay = new Date(displayDate.getFullYear(), displayDate.getMonth(), 0).getDate();
        for (let i = firstDayOfWeek - 1; i >= 0; i--) {
            const date = new Date(displayDate.getFullYear(), displayDate.getMonth() - 1, prevMonthLastDay - i);
            days.push({ date, currentMonth: false });
        }

        // Add days from current month
        for (let i = 1; i <= lastDay.getDate(); i++) {
            const date = new Date(displayDate.getFullYear(), displayDate.getMonth(), i);
            days.push({ date, currentMonth: true });
        }

        // Add days from next month to complete the grid (6 weeks)
        const remainingDays = 42 - days.length; // 6 rows of 7 days
        for (let i = 1; i <= remainingDays; i++) {
            const date = new Date(displayDate.getFullYear(), displayDate.getMonth() + 1, i);
            days.push({ date, currentMonth: false });
        }

        return days;
    };

    /**
     * Generate available time slots for a given date
     * @param {Date} date Date to generate slots for
     */
    const generateTimeSlots = (date) => {
        const slots = [];
        const startHour = 9; // 9 AM
        const endHour = 17; // 5 PM

        // Check if selected date is today, if so, only show future time slots
        const isSelectedToday = isToday(date);
        const currentHour = new Date().getHours();

        for (let hour = startHour; hour <= endHour; hour++) {
            // Skip past hours if selected date is today
            if (isSelectedToday && hour <= currentHour) continue;

            // Morning slot (on the hour)
            const morningSlot = new Date(date);
            morningSlot.setHours(hour, 0, 0, 0);

            // Afternoon slot (half past the hour)
            const afternoonSlot = new Date(date);
            afternoonSlot.setHours(hour, 30, 0, 0);

            // Check if slots are available (not in bookedSlots)
            const isMorningBooked = bookedSlots.some(
                booked =>
                    new Date(booked).getTime() === morningSlot.getTime()
            );

            const isAfternoonBooked = bookedSlots.some(
                booked =>
                    new Date(booked).getTime() === afternoonSlot.getTime()
            );

            if (!isMorningBooked) {
                slots.push({
                    time: morningSlot,
                    label: morningSlot.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    available: true
                });
            }

            if (!isAfternoonBooked) {
                slots.push({
                    time: afternoonSlot,
                    label: afternoonSlot.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    available: true
                });
            }
        }

        setAvailableSlots(slots);
    };

    /**
     * Handle time slot selection
     * @param {Object} slot Selected time slot
     */
    const handleTimeSelect = (slot) => {
        setSelectedTime(slot.time);

        if (onDateSelected) {
            onDateSelected(slot.time);
        }
    };

    /**
     * Initialize time slots when component mounts or selected date changes
     */
    useEffect(() => {
        if (selected) {
            generateTimeSlots(selected);
        }
    }, [selected, bookedSlots]);

    // Generate days for current month view
    const days = generateDays();
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div className="bg-white rounded-lg shadow-md p-6 max-w-3xl mx-auto">
            <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-gray-800">
                        Select Date & Time
                    </h2>
                    <div className="flex space-x-2">
                        <Button
                            variant="outline"
                            onClick={prevMonth}
                            className="p-2"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M15 19l-7-7 7-7"
                                />
                            </svg>
                        </Button>

                        <div className="text-lg font-medium text-gray-800 min-w-[140px] text-center">
                            {getMonthName(displayDate)} {displayDate.getFullYear()}
                        </div>

                        <Button
                            variant="outline"
                            onClick={nextMonth}
                            className="p-2"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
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
                        </Button>
                    </div>
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-y-2">
                    {/* Weekday Headers */}
                    {weekDays.map((day) => (
                        <div
                            key={day}
                            className="text-center text-sm font-medium text-gray-600 h-10 flex items-center justify-center"
                        >
                            {day}
                        </div>
                    ))}

                    {/* Calendar Days */}
                    {days.map((dayObj, index) => (
                        <div
                            key={index}
                            className="text-center"
                        >
                            <button
                                type="button"
                                onClick={() => handleDateClick(dayObj.date)}
                                disabled={!isSelectable(dayObj.date)}
                                className={`${getDayClass(dayObj.date)} ${!dayObj.currentMonth ? 'text-gray-400' : ''}`}
                            >
                                {dayObj.date.getDate()}
                            </button>
                        </div>
                    ))}
                </div>
            </div>  {/* Time Slots */}
            <div>
                <h3 className="text-lg font-medium text-gray-800 mb-3">
                    {selected ? (
                        <>
                            Available Times for{" "}
                            {selected.toLocaleDateString(undefined, {
                                weekday: "long",
                                month: "long",
                                day: "numeric",
                            })}
                        </>
                    ) : (
                        "Select a date to view available times"
                    )}
                </h3>

                {selected && (
                    <>
                        {availableSlots.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                                {availableSlots.map((slot, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handleTimeSelect(slot)}
                                        className={`
                      py-2 px-4 rounded-md text-sm font-medium transition-colors
                      ${selectedTime && selectedTime.getTime() === slot.time.getTime()
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-gray-100 text-gray-800 hover:bg-indigo-100 hover:text-indigo-800'
                                            }
                    `}
                                    >
                                        {slot.label}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 italic">
                                No available time slots for this date.
                            </p>
                        )}
                    </>
                )}
            </div>

            {/* Selected Date & Time Summary */}
            {selected && selectedTime && (
                <div className="mt-6 bg-indigo-50 rounded-lg p-4 border border-indigo-100">
                    <h4 className="text-md font-medium text-gray-800 mb-2">
                        Your Selected Schedule:
                    </h4>
                    <div className="flex items-center text-indigo-800">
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
                        {selectedTime.toLocaleDateString(undefined, {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric'
                        })}{' '}
                        at{' '}
                        {selectedTime.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Calendar;