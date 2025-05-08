const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
    interview: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Interview',
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    overallRating: {
        type: Number,
        min: 1,
        max: 10
    },
    technicalAssessment: {
        score: Number,
        strengths: [String],
        weaknesses: [String],
        accuracyScore: Number,
        knowledgeDepthScore: Number,
        problemSolvingScore: Number,
        comments: String
    },
    communicationAssessment: {
        score: Number,
        clarity: Number,
        conciseness: Number,
        articulation: Number,
        confidence: Number,
        strengths: [String],
        areaToImprove: [String],
        comments: String
    },
    languageAssessment: {
        score: Number,
        grammar: Number,
        vocabulary: Number,
        pronunciation: Number,
        fluency: Number,
        strengths: [String],
        areaToImprove: [String],
        comments: String
    },
    behavioralAssessment: {
        score: Number,
        strengths: [String],
        areaToImprove: [String],
        comments: String
    },
    questionSpecificFeedback: [{
        questionId: String,
        questionText: String,
        score: Number,
        strengths: [String],
        weaknesses: [String],
        suggestedAnswer: String,
        comments: String
    }],
    summary: String,
    improvementSuggestions: [String],
    recommendedResources: [{
        title: String,
        type: {
            type: String,
            enum: ['article', 'video', 'course', 'book', 'practice']
        },
        url: String,
        description: String
    }],
    learningPath: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LearningPath'
    },
    isGenerated: {
        type: Boolean,
        default: true
    },
    generatedAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Indexes
feedbackSchema.index({ interview: 1 });
feedbackSchema.index({ user: 1 });

const Feedback = mongoose.model('Feedback', feedbackSchema);

module.exports = Feedback;
