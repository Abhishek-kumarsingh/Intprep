const Interview = require('../models/Interview');
const User = require('../models/User');
const Resume = require('../models/Resume');
const interviewService = require('../services/interviewService');
const logger = require('../utils/logger');

// Create a new interview
exports.createInterview = async (req, res, next) => {
    try {
        const {
            title,
            domain,
            jobRole,
            difficultyLevel,
            scheduledAt,
            settings
        } = req.body;

        // Create new interview
        const interview = new Interview({
            user: req.user._id,
            title,
            domain,
            jobRole,
            difficultyLevel,
            scheduledAt,
            settings,
            status: scheduledAt ? 'scheduled' : 'in-progress'
        });

        await interview.save();

        res.status(201).json({
            success: true,
            interview
        });
    } catch (error) {
        next(error);
    }
};

// Get all interviews for current user
exports.getUserInterviews = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;

        // Build query
        const query = { user: req.user._id };

        // Add status filter if provided
        if (status) {
            query.status = status;
        }

        // Paginate results
        const options = {
            sort: { createdAt: -1 },
            skip: (page - 1) * limit,
            limit: parseInt(limit)
        };

        const interviews = await Interview.find(query, null, options);
        const total = await Interview.countDocuments(query);

        res.status(200).json({
            success: true,
            interviews,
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

// Get interview by ID
exports.getInterviewById = async (req, res, next) => {
    try {
        const interview = await Interview.findOne({
            _id: req.params.id,
            user: req.user._id
        }).populate('feedback', 'overallRating summary');

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: 'Interview not found'
            });
        }

        res.status(200).json({
            success: true,
            interview
        });
    } catch (error) {
        next(error);
    }
};

// Update interview settings
exports.updateInterview = async (req, res, next) => {
    try {
        const updates = {
            title: req.body.title,
            domain: req.body.domain,
            jobRole: req.body.jobRole,
            difficultyLevel: req.body.difficultyLevel,
            scheduledAt: req.body.scheduledAt,
            settings: req.body.settings,
            notes: req.body.notes
        };

        // Filter out undefined fields
        Object.keys(updates).forEach(key => updates[key] === undefined && delete updates[key]);

        // If scheduledAt is updated, update status if needed
        if (updates.scheduledAt && !req.body.status) {
            updates.status = 'scheduled';
        }

        const interview = await Interview.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: 'Interview not found'
            });
        }

        res.status(200).json({
            success: true,
            interview
        });
    } catch (error) {
        next(error);
    }
};

// Delete interview
exports.deleteInterview = async (req, res, next) => {
    try {
        const interview = await Interview.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: 'Interview not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Interview deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// Start interview session
exports.startInterview = async (req, res, next) => {
    try {
        const interview = await Interview.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: 'Interview not found'
            });
        }

        // Check if interview is already in progress or completed
        if (interview.status === 'in-progress') {
            return res.status(400).json({
                success: false,
                message: 'Interview is already in progress'
            });
        }

        if (interview.status === 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Interview is already completed'
            });
        }

        // Update interview status
        interview.status = 'in-progress';
        interview.startedAt = Date.now();

        // Generate initial questions if needed
        if (!interview.questions || interview.questions.length === 0) {
            // Get user's resume if available
            const resume = await Resume.findOne({
                user: req.user._id,
                isActive: true
            }).sort({ uploadedAt: -1 });

            // Generate questions based on domain, job role, and resume
            const questions = await interviewService.generateQuestions({
                domain: interview.domain,
                jobRole: interview.jobRole,
                difficultyLevel: interview.difficultyLevel,
                resumeData: resume ? resume.parsedData : null
            });

            interview.questions = questions.map(q => ({
                ...q,
                askedAt: null
            }));
        }

        await interview.save();

        res.status(200).json({
            success: true,
            interview
        });
    } catch (error) {
        next(error);
    }
};

// End interview session
exports.endInterview = async (req, res, next) => {
    try {
        const interview = await Interview.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: 'Interview not found'
            });
        }

        // Check if interview is in progress
        if (interview.status !== 'in-progress') {
            return res.status(400).json({
                success: false,
                message: 'Interview is not in progress'
            });
        }

        // Update interview status
        interview.status = 'completed';
        interview.completedAt = Date.now();

        // Calculate duration
        if (interview.startedAt) {
            interview.duration = Math.ceil((interview.completedAt - interview.startedAt) / (1000 * 60)); // in minutes
        }

        await interview.save();

        res.status(200).json({
            success: true,
            interview,
            message: 'Interview completed successfully'
        });
    } catch (error) {
        next(error);
    }
};

// Submit response to a question
exports.submitResponse = async (req, res, next) => {
    try {
        const { questionId, audioUrl, transcription, responseTime } = req.body;

        const interview = await Interview.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: 'Interview not found'
            });
        }

        // Check if interview is in progress
        if (interview.status !== 'in-progress') {
            return res.status(400).json({
                success: false,
                message: 'Interview is not in progress'
            });
        }

        // Check if question exists
        const questionIndex = interview.questions.findIndex(q => q.questionId === questionId);
        if (questionIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Question not found'
            });
        }

        // Add response
        interview.responses.push({
            questionId,
            audioUrl,
            transcription,
            responseTime,
            answeredAt: Date.now()
        });

        // Update question's askedAt if not set
        if (!interview.questions[questionIndex].askedAt) {
            interview.questions[questionIndex].askedAt = Date.now();
        }

        await interview.save();

        // Process response if needed and get feedback
        const responseFeedback = await interviewService.evaluateResponse({
            question: interview.questions[questionIndex],
            response: {
                transcription,
                responseTime
            },
            domain: interview.domain,
            jobRole: interview.jobRole
        });

        res.status(200).json({
            success: true,
            message: 'Response submitted successfully',
            feedback: responseFeedback
        });
    } catch (error) {
        next(error);
    }
};

// Get next question for interview
exports.getNextQuestion = async (req, res, next) => {
    try {
        const interview = await Interview.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: 'Interview not found'
            });
        }

        // Check if interview is in progress
        if (interview.status !== 'in-progress') {
            return res.status(400).json({
                success: false,
                message: 'Interview is not in progress'
            });
        }

        // Find unanswered questions
        const answeredQuestionIds = interview.responses.map(r => r.questionId);
        const unansweredQuestions = interview.questions.filter(
            q => !answeredQuestionIds.includes(q.questionId)
        );

        if (unansweredQuestions.length === 0) {
            // Generate additional questions if needed
            const newQuestions = await interviewService.generateAdditionalQuestions({
                domain: interview.domain,
                jobRole: interview.jobRole,
                difficultyLevel: interview.difficultyLevel,
                previousQuestions: interview.questions,
                previousResponses: interview.responses
            });

            if (newQuestions.length > 0) {
                const formattedQuestions = newQuestions.map(q => ({
                    ...q,
                    askedAt: null
                }));

                interview.questions = [...interview.questions, ...formattedQuestions];
                await interview.save();

                return res.status(200).json({
                    success: true,
                    question: formattedQuestions[0],
                    remainingQuestions: formattedQuestions.length
                });
            }

            // No more questions
            return res.status(200).json({
                success: true,
                question: null,
                remainingQuestions: 0,
                message: 'No more questions available'
            });
        }

        // Return next unanswered question
        const nextQuestion = unansweredQuestions[0];

        res.status(200).json({
            success: true,
            question: nextQuestion,
            remainingQuestions: unansweredQuestions.length - 1
        });
    } catch (error) {
        next(error);
    }
};

// Generate practice questions based on resume
exports.generatePracticeQuestions = async (req, res, next) => {
    try {
        const { domain, jobRole, difficultyLevel, count = 5, resumeId } = req.body;

        // Get resume data if resumeId is provided
        let resumeData = null;
        if (resumeId) {
            const resume = await Resume.findOne({
                _id: resumeId,
                user: req.user._id
            });

            if (resume) {
                resumeData = resume.parsedData;
            }
        }

        // Generate questions
        const questions = await interviewService.generateQuestions({
            domain,
            jobRole,
            difficultyLevel,
            resumeData,
            count
        });

        res.status(200).json({
            success: true,
            questions
        });
    } catch (error) {
        next(error);
    }
};
