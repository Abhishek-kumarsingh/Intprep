const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const interviewController = require('../controllers/interviewController');
const { validate } = require('../middleware/validation');
const { authenticateToken, requireVerified } = require('../middleware/auth');

// Create a new interview
router.post(
    '/',
    authenticateToken,
    requireVerified,
    [
        body('title').notEmpty().withMessage('Interview title is required'),
        body('domain').notEmpty().withMessage('Domain is required'),
        body('jobRole').optional(),
        body('difficultyLevel').optional().isIn(['beginner', 'intermediate', 'advanced', 'expert']).withMessage('Invalid difficulty level'),
        body('scheduledAt').optional().isISO8601().withMessage('Invalid date format'),
        body('settings').optional().isObject().withMessage('Settings must be an object'),
    ],
    validate,
    interviewController.createInterview
);

// Get all interviews for current user
router.get('/', authenticateToken, interviewController.getUserInterviews);

// Get interview by ID
router.get(
    '/:id',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid interview ID'),
    ],
    validate,
    interviewController.getInterviewById
);

// Update interview settings
router.put(
    '/:id',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid interview ID'),
        body('title').optional(),
        body('domain').optional(),
        body('jobRole').optional(),
        body('difficultyLevel').optional().isIn(['beginner', 'intermediate', 'advanced', 'expert']).withMessage('Invalid difficulty level'),
        body('scheduledAt').optional().isISO8601().withMessage('Invalid date format'),
        body('settings').optional().isObject().withMessage('Settings must be an object'),
    ],
    validate,
    interviewController.updateInterview
);

// Delete interview
router.delete(
    '/:id',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid interview ID'),
    ],
    validate,
    interviewController.deleteInterview
);

// Start interview session
router.post(
    '/:id/start',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid interview ID'),
    ],
    validate,
    interviewController.startInterview
);

// End interview session
router.post(
    '/:id/end',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid interview ID'),
    ],
    validate,
    interviewController.endInterview
);

// Submit response to a question
router.post(
    '/:id/response',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid interview ID'),
        body('questionId').notEmpty().withMessage('Question ID is required'),
        body('audioUrl').optional(),
        body('transcription').optional(),
        body('responseTime').optional().isNumeric().withMessage('Response time must be a number'),
    ],
    validate,
    interviewController.submitResponse
);

// Get next question for interview
router.get(
    '/:id/next-question',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid interview ID'),
    ],
    validate,
    interviewController.getNextQuestion
);

// Generate practice questions based on resume
router.post(
    '/generate-questions',
    authenticateToken,
    [
        body('domain').notEmpty().withMessage('Domain is required'),
        body('jobRole').optional(),
        body('difficultyLevel').optional().isIn(['beginner', 'intermediate', 'advanced', 'expert']).withMessage('Invalid difficulty level'),
        body('count').optional().isNumeric().withMessage('Count must be a number'),
        body('resumeId').optional().isMongoId().withMessage('Invalid resume ID'),
    ],
    validate,
    interviewController.generatePracticeQuestions
);

module.exports = router;
