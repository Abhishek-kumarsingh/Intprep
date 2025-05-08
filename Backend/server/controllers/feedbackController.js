const Feedback = require('../models/Feedback');
const Interview = require('../models/Interview');
const feedbackService = require('../services/feedbackService');
const learningPathService = require('../services/learningPathService');
const pdfGenerator = require('../utils/pdfGenerator');
const logger = require('../utils/logger');

// Generate feedback for a completed interview
exports.generateFeedback = async (req, res, next) => {
    try {
        const { interviewId } = req.body;
        // Find interview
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
        // Check if interview is completed
        if (interview.status !== 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Interview must be completed to generate feedback'
            });
        }
        // Check if feedback already exists
        let feedback = await Feedback.findOne({ interview: interviewId });
        if (feedback) {
            return res.status(400).json({
                success: false,
                message: 'Feedback already exists for this interview',
                feedback
            });
        }
        // Generate feedback
        const generatedFeedback = await feedbackService.generateInterviewFeedback(interview);
        // Create feedback document
        feedback = new Feedback({
            interview: interviewId,
            user: req.user._id,
            ...generatedFeedback,
            isGenerated: true,
            generatedAt: Date.now()
        });
        await feedback.save();
        // Update interview with feedback reference
        interview.feedback = feedback._id;
        await interview.save();
        res.status(201).json({
            success: true,
            feedback
        });
    } catch (error) {
        next(error);
    }
};

// Get all feedback for current user
exports.getUserFeedback = async (req, res, next) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        // Paginate results
        const options = {
            sort: { createdAt: -1 },
            skip: (page - 1) * limit,
            limit: parseInt(limit),
            populate: {
                path: 'interview',
                select: 'title domain jobRole difficultyLevel'
            }
        };
        const feedback = await Feedback.find({ user: req.user._id }, null, options);
        const total = await Feedback.countDocuments({ user: req.user._id });
        res.status(200).json({
            success: true,
            feedback,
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

// Get feedback by ID
exports.getFeedbackById = async (req, res, next) => {
    try {
        const feedback = await Feedback.findOne({
            _id: req.params.id,
            user: req.user._id
        }).populate({
            path: 'interview',
            select: 'title domain jobRole difficultyLevel questions responses'
        });
        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }
        res.status(200).json({
            success: true,
            feedback
        });
    } catch (error) {
        next(error);
    }
};

// Get feedback for a specific interview
exports.getFeedbackByInterviewId = async (req, res, next) => {
    try {
        const { interviewId } = req.params;
        // First check if the interview belongs to the user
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
        const feedback = await Feedback.findOne({ interview: interviewId });
        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found for this interview'
            });
        }
        res.status(200).json({
            success: true,
            feedback
        });
    } catch (error) {
        next(error);
    }
};

// Update feedback (admin or manual adjustments)
exports.updateFeedback = async (req, res, next) => {
    try {
        const updates = {
            overallRating: req.body.overallRating,
            summary: req.body.summary,
            improvementSuggestions: req.body.improvementSuggestions,
            questionSpecificFeedback: req.body.questionSpecificFeedback,
            technicalAssessment: req.body.technicalAssessment,
            communicationAssessment: req.body.communicationAssessment,
            languageAssessment: req.body.languageAssessment,
            behavioralAssessment: req.body.behavioralAssessment,
            updatedAt: Date.now()
        };
        // Filter out undefined fields
        Object.keys(updates).forEach(key => updates[key] === undefined && delete updates[key]);
        const feedback = await Feedback.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { $set: updates },
            { new: true, runValidators: true }
        );
        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }
        res.status(200).json({
            success: true,
            feedback
        });
    } catch (error) {
        next(error);
    }
};

// Generate learning path based on feedback
exports.generateLearningPath = async (req, res, next) => {
    try {
        const feedback = await Feedback.findOne({
            _id: req.params.id,
            user: req.user._id
        }).populate('interview');
        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }
        // Generate learning path
        const learningPath = await learningPathService.generateLearningPath(feedback);
        // Update feedback with learning path
        feedback.recommendedResources = learningPath.resources;
        feedback.learningPath = learningPath.id;
        await feedback.save();
        res.status(200).json({
            success: true,
            learningPath
        });
    } catch (error) {
        next(error);
    }
};

// Add user notes to feedback
exports.addNotes = async (req, res, next) => {
    try {
        const { notes } = req.body;
        const feedback = await Feedback.findOne({
            _id: req.params.id,
            user: req.user._id
        });
        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }
        // Update notes
        feedback.notes = notes;
        feedback.updatedAt = Date.now();
        await feedback.save();
        res.status(200).json({
            success: true,
            message: 'Notes added successfully'
        });
    } catch (error) {
        next(error);
    }
};

// Export feedback as PDF
exports.exportFeedback = async (req, res, next) => {
    try {
        const feedback = await Feedback.findOne({
            _id: req.params.id,
            user: req.user._id
        }).populate({
            path: 'interview',
            select: 'title domain jobRole difficultyLevel questions responses startedAt completedAt'
        });
        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }
        // Generate PDF
        const pdfBuffer = await pdfGenerator.generateFeedbackPdf(feedback);
        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="feedback-${feedback._id}.pdf"`);
        res.status(200).send(pdfBuffer);
    } catch (error) {
        next(error);
    }
};