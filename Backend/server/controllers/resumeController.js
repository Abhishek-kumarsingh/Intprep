const Resume = require('../models/Resume');
const resumeParsingService = require('../services/resumeParsingService');
const { Storage } = require('@google-cloud/storage');
const path = require('path');
const fs = require('fs');
const os = require('os');
const logger = require('../utils/logger');

// Initialize Google Cloud Storage
const storage = new Storage({
    keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
});
const bucketName = process.env.GCS_BUCKET_NAME || 'interview-platform-resumes';
const bucket = storage.bucket(bucketName);

// Upload resume
exports.uploadResume = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        // Get file details
        const originalname = req.file.originalname;
        const mimetype = req.file.mimetype;
        const buffer = req.file.buffer;
        const fileSize = req.file.size;

        // Determine file type
        let fileType = 'other';
        if (mimetype === 'application/pdf') {
            fileType = 'pdf';
        } else if (mimetype === 'application/msword') {
            fileType = 'doc';
        } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            fileType = 'docx';
        } else if (mimetype === 'text/plain') {
            fileType = 'txt';
        }

        // Generate unique filename
        const filename = `${req.user._id}-${Date.now()}${path.extname(originalname)}`;

        // Upload to Google Cloud Storage
        const file = bucket.file(`resumes/${filename}`);
        const stream = file.createWriteStream({
            metadata: {
                contentType: mimetype
            }
        });

        stream.on('error', (err) => {
            logger.error('Error uploading to GCS:', err);
            return next(err);
        });

        stream.on('finish', async () => {
            try {
                // Set file to be publicly readable
                await file.makePublic();

                // Get public URL
                const publicUrl = `https://storage.googleapis.com/${bucketName}/resumes/${filename}`;

                // Create resume document
                const resume = new Resume({
                    user: req.user._id,
                    fileName: originalname,
                    originalUrl: publicUrl,
                    fileSize,
                    fileType,
                    isActive: true,
                    uploadedAt: Date.now(),
                    parsingStatus: 'pending'
                });

                await resume.save();

                // Start parsing in background
                resumeParsingService.parseResumeFile(resume._id, publicUrl, fileType)
                    .catch(err => {
                        logger.error(`Error parsing resume ${resume._id}:`, err);
                    });

                res.status(201).json({
                    success: true,
                    resume,
                    message: 'Resume uploaded successfully and parsing started'
                });
            } catch (error) {
                next(error);
            }
        });

        // Write file to GCS
        stream.end(buffer);
    } catch (error) {
        next(error);
    }
};

// Get all resumes for current user
exports.getUserResumes = async (req, res, next) => {
    try {
        const resumes = await Resume.find({
            user: req.user._id
        }).sort({ uploadedAt: -1 });

        res.status(200).json({
            success: true,
            resumes
        });
    } catch (error) {
        next(error);
    }
};

// Get resume by ID
exports.getResumeById = async (req, res, next) => {
    try {
        const resume = await Resume.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: 'Resume not found'
            });
        }

        res.status(200).json({
            success: true,
            resume
        });
    } catch (error) {
        next(error);
    }
};

// Parse existing resume
exports.parseResume = async (req, res, next) => {
    try {
        const resume = await Resume.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: 'Resume not found'
            });
        }

        // Check if already parsing
        if (resume.parsingStatus === 'processing') {
            return res.status(400).json({
                success: false,
                message: 'Resume is already being parsed'
            });
        }

        // Update status
        resume.parsingStatus = 'processing';
        await resume.save();

        // Start parsing in background
        resumeParsingService.parseResumeFile(resume._id, resume.originalUrl, resume.fileType)
            .catch(err => {
                logger.error(`Error parsing resume ${resume._id}:`, err);
            });

        res.status(200).json({
            success: true,
            message: 'Resume parsing started'
        });
    } catch (error) {
        next(error);
    }
};

// Update resume metadata
exports.updateResume = async (req, res, next) => {
    try {
        const updates = {
            isActive: req.body.isActive,
            fileName: req.body.fileName
        };

        // Filter out undefined fields
        Object.keys(updates).forEach(key => updates[key] === undefined && delete updates[key]);

        const resume = await Resume.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: 'Resume not found'
            });
        }

        res.status(200).json({
            success: true,
            resume
        });
    } catch (error) {
        next(error);
    }
};

// Delete resume
exports.deleteResume = async (req, res, next) => {
    try {
        const resume = await Resume.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: 'Resume not found'
            });
        }

        // Delete file from Google Cloud Storage if exists
        if (resume.originalUrl) {
            const filename = resume.originalUrl.split('/').pop();
            const file = bucket.file(`resumes/${filename}`);

            try {
                await file.delete();
            } catch (err) {
                logger.warn(`Error deleting file ${filename} from GCS:`, err);
                // Continue even if file deletion fails
            }
        }

        // Delete parsed file if exists
        if (resume.parsedUrl) {
            const filename = resume.parsedUrl.split('/').pop();
            const file = bucket.file(`parsed-resumes/${filename}`);

            try {
                await file.delete();
            } catch (err) {
                logger.warn(`Error deleting parsed file ${filename} from GCS:`, err);
                // Continue even if file deletion fails
            }
        }

        // Delete from database
        await resume.remove();

        res.status(200).json({
            success: true,
            message: 'Resume deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// Get job recommendations based on resume
exports.getJobRecommendations = async (req, res, next) => {
    try {
        const resume = await Resume.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: 'Resume not found'
            });
        }

        // Check if resume is parsed
        if (resume.parsingStatus !== 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Resume has not been fully parsed yet'
            });
        }

        // Get job recommendations
        const recommendations = await resumeParsingService.getJobRecommendations(resume);

        res.status(200).json({
            success: true,
            recommendations
        });
    } catch (error) {
        next(error);
    }
};

// Get skill gap analysis based on job role
exports.getSkillGapAnalysis = async (req, res, next) => {
    try {
        const { jobRole, jobDescription } = req.body;

        const resume = await Resume.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: 'Resume not found'
            });
        }

        // Check if resume is parsed
        if (resume.parsingStatus !== 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Resume has not been fully parsed yet'
            });
        }

        // Get skill gap analysis
        const analysis = await resumeParsingService.getSkillGapAnalysis(resume, jobRole, jobDescription);

        res.status(200).json({
            success: true,
            analysis
        });
    } catch (error) {
        next(error);
    }
};
