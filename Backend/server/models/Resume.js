const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    fileName: String,
    originalUrl: String,
    parsedUrl: String, // URL to the parsed version if applicable
    fileSize: Number,
    fileType: {
        type: String,
        enum: ['pdf', 'docx', 'doc', 'txt', 'other']
    },
    isActive: {
        type: Boolean,
        default: true
    },
    uploadedAt: {
        type: Date,
        default: Date.now
    },
    lastParsedAt: Date,
    parsedData: {
        contactInfo: {
            name: String,
            email: String,
            phone: String,
            location: String,
            linkedin: String,
            website: String
        },
        education: [{
            institution: String,
            degree: String,
            field: String,
            startDate: Date,
            endDate: Date,
            gpa: String,
            highlights: [String]
        }],
        workExperience: [{
            company: String,
            position: String,
            startDate: Date,
            endDate: Date,
            description: String,
            location: String,
            highlights: [String]
        }],
        skills: [{
            name: String,
            level: String,
            category: String
        }],
        projects: [{
            name: String,
            description: String,
            technologies: [String],
            url: String,
            startDate: Date,
            endDate: Date,
            highlights: [String]
        }],
        certifications: [{
            name: String,
            issuer: String,
            dateObtained: Date,
            expiryDate: Date,
            id: String
        }],
        languages: [{
            name: String,
            proficiency: String
        }]
    },
    parsedText: String, // Full text of the resume
    parsingStatus: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending'
    },
    parsingError: String,
    // Vector representations for semantic search
    embedding: {
        type: [Number],
        select: false // Don't return this field by default
    },
    // Extracted keywords for matching
    keywords: [String]
}, {
    timestamps: true
});

// Indexes
resumeSchema.index({ user: 1, isActive: 1 });
resumeSchema.index({ keywords: 1 });

const Resume = mongoose.model('Resume', resumeSchema);

module.exports = Resume;
