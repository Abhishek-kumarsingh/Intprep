const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const resumeController = require('../controllers/resumeController');
const { validate, fileValidator } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');
const multer = require('multer');

// Configure multer for file uploads
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 } // 10 MB limit
});

// Upload and parse resume
router.post(
    '/upload',
    authenticateToken,
    upload.single('resume'),
    fileValidator(10 * 1024 * 1024, ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']),
    resumeController.uploadResume
);

// Get all resumes for current user
router.get('/', authenticateToken, resumeController.getUserResumes);

// Get resume by ID
router.get(
    '/:id',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid resume ID'),
    ],
    validate,
    resumeController.getResumeById
);

// Parse existing resume
router.post(
    '/:id/parse',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid resume ID'),
    ],
    validate,
    resumeController.parseResume
);

// Update resume metadata
router.put(
    '/:id',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid resume ID'),
        body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
        body('fileName').optional(),
    ],
    validate,
    resumeController.updateResume
);

// Delete resume
router.delete(
    '/:id',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid resume ID'),
    ],
    validate,
    resumeController.deleteResume
);

// Get job recommendations based on resume
router.get(
    '/:id/job-recommendations',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid resume ID'),
    ],
    validate,
    resumeController.getJobRecommendations
);

// Get skill gap analysis based on job role
router.post(
    '/:id/skill-gap',
    authenticateToken,
    [
        param('id').isMongoId().withMessage('Invalid resume ID'),
        body('jobRole').notEmpty().withMessage('Job role is required'),
        body('jobDescription').optional(),
    ],
    validate,
    resumeController.getSkillGapAnalysis
);

module.exports = router;
