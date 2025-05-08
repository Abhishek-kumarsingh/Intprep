const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true
    },
    domain: {
        type: String,
        required: true
    },
    jobRole: String,
    difficultyLevel: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced', 'expert'],
        default: 'intermediate'
    },
    status: {
        type: String,
        enum: ['scheduled', 'in-progress', 'completed', 'cancelled'],
        default: 'scheduled'
    },
    scheduledAt: {
        type: Date
    },
    startedAt: Date,
    completedAt: Date,
    duration: Number, // in minutes
    questions: [{
        questionId: String,
        text: String,
        type: {
            type: String,
            enum: ['technical', 'behavioral', 'scenario', 'language-assessment']
        },
        difficulty: String,
        skills: [String],
        askedAt: Date
    }],
    responses: [{
        questionId: String,
        audioUrl: String,
        transcription: String,
        responseTime: Number, // in seconds
        answeredAt: Date
    }],
    feedback: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Feedback'
    },
    settings: {
        voiceEnabled: {
            type: Boolean,
            default: true
        },
        languageAssessment: {
            type: Boolean,
            default: false
        },
        interviewerVoiceId: String,
        customInstructions: String
    },
    notes: String,
    aiInterviewer: {
        name: {
            type: String,
            default: 'AI Interviewer'
        },
        persona: String
    }
}, {
    timestamps: true
});

// Indexes
interviewSchema.index({ user: 1, status: 1 });
interviewSchema.index({ scheduledAt: 1 });

const Interview = mongoose.model('Interview', interviewSchema);

module.exports = Interview;
