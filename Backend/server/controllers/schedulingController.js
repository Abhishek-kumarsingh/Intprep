const Schedule = require('../models/Schedule');
const Interview = require('../models/Interview');
const User = require('../models/User');
const { google } = require('googleapis');
const { OAuth2 } = google.auth;
const moment = require('moment-timezone');
const logger = require('../utils/logger');

// Create a new schedule
exports.createSchedule = async (req, res, next) => {
    try {
        const {
            title,
            startTime,
            endTime,
            timezone,
            interviewId,
            description,
            isRecurring,
            recurrencePattern,
            reminderSettings,
            isPrepTime
        } = req.body;

        // Validate that start time is before end time
        if (new Date(startTime) >= new Date(endTime)) {
            return res.status(400).json({
                success: false,
                message: 'Start time must be before end time'
            });
        }

        // If interviewId is provided, verify it exists and belongs to user
        if (interviewId) {
            const interview = await Interview.findOne({
                _id: interviewId,
                user: req.user._id
            });

            if (!interview) {
                return res.status(404).json({
                    success: false,
                    message: 'Interview not found'
                });
            }
        }

        // Create schedule
        const schedule = new Schedule({
            user: req.user._id,
            title,
            startTime,
            endTime,
            timezone: timezone || 'UTC',
            interview: interviewId,
            description,
            isRecurring,
            recurrencePattern,
            reminderSettings,
            isPrepTime
        });

        await schedule.save();

        // If this is for an interview, update interview scheduledAt
        if (interviewId && !isPrepTime) {
            await Interview.findByIdAndUpdate(interviewId, {
                scheduledAt: startTime
            });
        }

        res.status(201).json({
            success: true,
            schedule
        });
    } catch (error) {
        next(error);
    }
};

// Get all schedules for current user
exports.getUserSchedules = async (req, res, next) => {
    try {
        const { startDate, endDate, page = 1, limit = 10 } = req.query;

        // Build query
        const query = { user: req.user._id };

        // Add date range filter if provided
        if (startDate && endDate) {
            query.startTime = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        } else if (startDate) {
            query.startTime = { $gte: new Date(startDate) };
        } else if (endDate) {
            query.startTime = { $lte: new Date(endDate) };
        }

        // Paginate results
        const options = {
            sort: { startTime: 1 },
            skip: (page - 1) * limit,
            limit: parseInt(limit),
            populate: {
                path: 'interview',
                select: 'title domain jobRole'
            }
        };

        const schedules = await Schedule.find(query, null, options);
        const total = await Schedule.countDocuments(query);

        res.status(200).json({
            success: true,
            schedules,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        next(error);
    }
};

// Get schedule by ID
exports.getScheduleById = async (req, res, next) => {
    try {
        const schedule = await Schedule.findOne({
            _id: req.params.id,
            user: req.user._id
        }).populate({
            path: 'interview',
            select: 'title domain jobRole difficultyLevel'
        });

        if (!schedule) {
            return res.status(404).json({
                success: false,
                message: 'Schedule not found'
            });
        }

        res.status(200).json({
            success: true,
            schedule
        });
    } catch (error) {
        next(error);
    }
};

// Update schedule
exports.updateSchedule = async (req, res, next) => {
    try {
        const updates = {
            title: req.body.title,
            startTime: req.body.startTime,
            endTime: req.body.endTime,
            timezone: req.body.timezone,
            description: req.body.description,
            reminderSettings: req.body.reminderSettings,
            status: req.body.status
        };

        // Filter out undefined fields
        Object.keys(updates).forEach(key => updates[key] === undefined && delete updates[key]);

        // If updating start and end times, validate
        if (updates.startTime && updates.endTime) {
            if (new Date(updates.startTime) >= new Date(updates.endTime)) {
                return res.status(400).json({
                    success: false,
                    message: 'Start time must be before end time'
                });
            }
        } else if (updates.startTime && !updates.endTime) {
            // If only updating start time, get the current schedule to check
            const currentSchedule = await Schedule.findById(req.params.id);
            if (new Date(updates.startTime) >= new Date(currentSchedule.endTime)) {
                return res.status(400).json({
                    success: false,
                    message: 'Start time must be before end time'
                });
            }
        } else if (!updates.startTime && updates.endTime) {
            // If only updating end time, get the current schedule to check
            const currentSchedule = await Schedule.findById(req.params.id);
            if (new Date(currentSchedule.startTime) >= new Date(updates.endTime)) {
                return res.status(400).json({
                    success: false,
                    message: 'Start time must be before end time'
                });
            }
        }

        const schedule = await Schedule.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!schedule) {
            return res.status(404).json({
                success: false,
                message: 'Schedule not found'
            });
        }

        // If this schedule is for an interview and not prep time, update interview scheduledAt
        if (schedule.interview && !schedule.isPrepTime && updates.startTime) {
            await Interview.findByIdAndUpdate(schedule.interview, {
                scheduledAt: updates.startTime
            });
        }

        res.status(200).json({
            success: true,
            schedule
        });
    } catch (error) {
        next(error);
    }
};

// Delete schedule
exports.deleteSchedule = async (req, res, next) => {
    try {
        const schedule = await Schedule.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!schedule) {
            return res.status(404).json({
                success: false,
                message: 'Schedule not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Schedule deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// Get upcoming schedules
exports.getUpcomingSchedules = async (req, res, next) => {
    try {
        const now = new Date();
        const oneWeekLater = new Date(now);
        oneWeekLater.setDate(oneWeekLater.getDate() + 7);

        const schedules = await Schedule.find({
            user: req.user._id,
            startTime: { $gte: now, $lte: oneWeekLater },
            status: 'scheduled'
        }).sort({ startTime: 1 }).populate({
            path: 'interview',
            select: 'title domain jobRole'
        });

        res.status(200).json({
            success: true,
            schedules
        });
    } catch (error) {
        next(error);
    }
};

// Get available time slots for interview
exports.getAvailableSlots = async (req, res, next) => {
    try {
        const { date, duration = 60 } = req.body; // duration in minutes

        // Parse date
        const targetDate = new Date(date);
        const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

        // Get user's schedules for the day
        const schedules = await Schedule.find({
            user: req.user._id,
            $or: [
                { startTime: { $gte: startOfDay, $lte: endOfDay } },
                { endTime: { $gte: startOfDay, $lte: endOfDay } }
            ]
        });

        // Default working hours (9 AM to 5 PM)
        const workingHoursStart = 9;
        const workingHoursEnd = 17;

        // Generate available slots
        const slots = [];
        for (let hour = workingHoursStart; hour < workingHoursEnd; hour++) {
            for (let minute = 0; minute < 60; minute += 30) {
                const slotStart = new Date(targetDate);
                slotStart.setHours(hour, minute, 0, 0);

                const slotEnd = new Date(slotStart);
                slotEnd.setMinutes(slotEnd.getMinutes() + duration);

                // Skip if slot end is after working hours
                if (slotEnd.getHours() > workingHoursEnd ||
                    (slotEnd.getHours() === workingHoursEnd && slotEnd.getMinutes() > 0)) {
                    continue;
                }

                // Check if slot conflicts with existing schedules
                const hasConflict = schedules.some(schedule => {
                    const scheduleStart = new Date(schedule.startTime);
                    const scheduleEnd = new Date(schedule.endTime);

                    return (
                        (slotStart >= scheduleStart && slotStart < scheduleEnd) ||
                        (slotEnd > scheduleStart && slotEnd <= scheduleEnd) ||
                        (slotStart <= scheduleStart && slotEnd >= scheduleEnd)
                    );
                });

                if (!hasConflict) {
                    slots.push({
                        start: slotStart,
                        end: slotEnd
                    });
                }
            }
        }

        res.status(200).json({
            success: true,
            date: targetDate,
            duration,
            availableSlots: slots
        });
    } catch (error) {
        next(error);
    }
};

// Sync with external calendar (Google Calendar, etc.)
exports.syncWithExternalCalendar = async (req, res, next) => {
    try {
        const { provider, authCode, accessToken } = req.body;

        if (provider === 'google') {
            // Create OAuth2 client
            const oauth2Client = new OAuth2(
                process.env.GOOGLE_CALENDAR_CLIENT_ID,
                process.env.GOOGLE_CALENDAR_CLIENT_SECRET,
                process.env.GOOGLE_CALENDAR_REDIRECT_URI
            );

            // Get tokens
            let tokens;
            if (authCode) {
                const { tokens: newTokens } = await oauth2Client.getToken(authCode);
                tokens = newTokens;

                // Save tokens to user
                await User.findByIdAndUpdate(req.user._id, {
                    'calendarIntegrations.google.refreshToken': tokens.refresh_token,
                    'calendarIntegrations.google.accessToken': tokens.access_token,
                    'calendarIntegrations.google.expiryDate': tokens.expiry_date
                });
            } else if (accessToken) {
                tokens = { access_token: accessToken };
            } else {
                // Get tokens from user
                const user = await User.findById(req.user._id);
                if (!user.calendarIntegrations?.google?.refreshToken) {
                    return res.status(400).json({
                        success: false,
                        message: 'Google Calendar not connected. Please provide an auth code.'
                    });
                }

                // Set credentials
                oauth2Client.setCredentials({
                    refresh_token: user.calendarIntegrations.google.refreshToken
                });

                // Refresh token if needed
                const refreshedTokens = await oauth2Client.refreshAccessToken();
                tokens = refreshedTokens.credentials;

                // Update tokens
                await User.findByIdAndUpdate(req.user._id, {
                    'calendarIntegrations.google.accessToken': tokens.access_token,
                    'calendarIntegrations.google.expiryDate': tokens.expiry_date
                });
            }

            // Set credentials
            oauth2Client.setCredentials(tokens);

            // Create calendar client
            const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

            // Get upcoming interviews
            const upcomingInterviews = await Interview.find({
                user: req.user._id,
                status: 'scheduled',
                scheduledAt: { $gte: new Date() }
            });

            // Sync each interview
            for (const interview of upcomingInterviews) {
                // Check if interview already has a calendar event
                const schedule = await Schedule.findOne({
                    interview: interview._id,
                    user: req.user._id
                });

                if (schedule && !schedule.calendarEventId) {
                    // Create calendar event
                    const startTime = new Date(schedule.startTime);
                    const endTime = new Date(schedule.endTime);

                    const event = {
                        summary: `Interview: ${interview.title}`,
                        description: `Interview preparation for ${interview.domain} - ${interview.jobRole}`,
                        start: {
                            dateTime: startTime.toISOString(),
                            timeZone: schedule.timezone || 'UTC'
                        },
                        end: {
                            dateTime: endTime.toISOString(),
                            timeZone: schedule.timezone || 'UTC'
                        },
                        reminders: {
                            useDefault: false,
                            overrides: [
                                { method: 'email', minutes: 30 },
                                { method: 'popup', minutes: 15 }
                            ]
                        }
                    };

                    const result = await calendar.events.insert({
                        calendarId: 'primary',
                        resource: event
                    });

                    // Update schedule with calendar event ID
                    schedule.calendarEventId = result.data.id;
                    await schedule.save();
                }
            }

            res.status(200).json({
                success: true,
                message: 'Successfully synced with Google Calendar',
                syncedInterviews: upcomingInterviews.length
            });
        } else if (provider === 'outlook') {
            // Similar implementation for Outlook calendar
            // ...

            res.status(501).json({
                success: false,
                message: 'Outlook Calendar integration not implemented yet'
            });
        } else {
            return res.status(400).json({
                success: false,
                message: 'Invalid calendar provider'
            });
        }
    } catch (error) {
        next(error);
    }
};
