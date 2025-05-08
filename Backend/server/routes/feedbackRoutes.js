const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const feedbackController = require('../controllers/feedbackController');
const { validate } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

// Generate feedback for a completed interview
router.post(
    '/generate',
    authenticateToken,
    [
        body('interviewId').isMongoId().withMessage('Invalid interview ID'),
    ],
    validate,
    feedbackController.generateFeedback
);

// Get all feedback for current user
router.get('/', authenticateToken, feedbackController.getUserFeedback);

// Get feedback by ID
router.get(
    '/:id',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid feedback ID'),
    ],
    validate,
    feedbackController.getFeedbackById
);

// Get feedback for a specific interview
router.get(
    '/interview/:interviewId',
    authenticateToken,
    [
        param('interviewId').isMongoId().withMessage('Invalid interview ID'),
    ],
    validate,
    feedbackController.getFeedbackByInterviewId
);

// Update feedback (admin or manual adjustments)
router.put(
    '/:id',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid feedback ID'),
        body('overallRating').optional().isNumeric().isInt({ min: 1, max: 10 }).withMessage('Rating must be between 1 and 10'),
        body('summary').optional(),
        body('improvementSuggestions').optional().isArray().withMessage('Improvement suggestions must be an array'),
        body('questionSpecificFeedback').optional().isArray().withMessage('Question feedback must be an array'),
    ],
    validate,
    feedbackController.updateFeedback
);

// Generate learning path based on feedback
router.post(
    '/:id/learning-path',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid feedback ID'),
    ],
    validate,
    feedbackController.generateLearningPath
);

// Add user notes to feedback
router.post(
    '/:id/notes',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid feedback ID'),
        body('notes').notEmpty().withMessage('Notes content is required'),
    ],
    validate,
    feedbackController.addNotes
);

// Export feedback as PDF
router.get(
    '/:id/export',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid feedback ID'),
    ],
    validate,
    feedbackController.exportFeedback
);

module.exports = router;
