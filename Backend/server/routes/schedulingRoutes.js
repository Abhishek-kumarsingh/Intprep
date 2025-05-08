const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const schedulingController = require('../controllers/schedulingController');
const { validate } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

// Create a new schedule
router.post(
    '/',
    authenticateToken,
    [
        body('title').notEmpty().withMessage('Title is required'),
        body('startTime').notEmpty().isISO8601().withMessage('Valid start time is required'),
        body('endTime').notEmpty().isISO8601().withMessage('Valid end time is required'),
        body('timezone').optional(),
        body('interviewId').optional().isMongoId().withMessage('Invalid interview ID'),
        body('description').optional(),
        body('isRecurring').optional().isBoolean().withMessage('isRecurring must be a boolean'),
        body('reminderSettings').optional().isObject().withMessage('reminderSettings must be an object'),
        body('isPrepTime').optional().isBoolean().withMessage('isPrepTime must be a boolean'),
    ],
    validate,
    schedulingController.createSchedule
);

// Get all schedules for current user
router.get('/', authenticateToken, schedulingController.getUserSchedules);

// Get schedule by ID
router.get(
    '/:id',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid schedule ID'),
    ],
    validate,
    schedulingController.getScheduleById
);

// Update schedule
router.put(
    '/:id',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid schedule ID'),
        body('title').optional(),
        body('startTime').optional().isISO8601().withMessage('Invalid start time'),
        body('endTime').optional().isISO8601().withMessage('Invalid end time'),
        body('timezone').optional(),
        body('description').optional(),
        body('reminderSettings').optional().isObject().withMessage('reminderSettings must be an object'),
        body('status').optional().isIn(['scheduled', 'completed', 'cancelled', 'missed']).withMessage('Invalid status'),
    ],
    validate,
    schedulingController.updateSchedule
);

// Delete schedule
router.delete(
    '/:id',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid schedule ID'),
    ],
    validate,
    schedulingController.deleteSchedule
);

// Get upcoming schedules
router.get('/upcoming', authenticateToken, schedulingController.getUpcomingSchedules);

// Get available time slots for interview
router.post(
    '/available-slots',
    authenticateToken,
    [
        body('date').notEmpty().isISO8601().withMessage('Valid date is required'),
        body('duration').optional().isNumeric().withMessage('Duration must be a number'),
    ],
    validate,
    schedulingController.getAvailableSlots
);

// Sync with external calendar (Google Calendar, etc.)
router.post(
    '/sync-calendar',
    authenticateToken,
    [
        body('provider').notEmpty().isIn(['google', 'outlook']).withMessage('Valid provider is required'),
        body('authCode').optional(),
        body('accessToken').optional(),
    ],
    validate,
    schedulingController.syncWithExternalCalendar
);

module.exports = router;
