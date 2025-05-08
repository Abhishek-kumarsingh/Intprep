const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    interview: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Interview'
    },
    title: {
        type: String,
        required: true
    },
    description: String,
    startTime: {
        type: Date,
        required: true
    },
    endTime: {
        type: Date,
        required: true
    },
    timezone: {
        type: String,
        default: 'UTC'
    },
    isRecurring: {
        type: Boolean,
        default: false
    },
    recurrencePattern: {
        frequency: {
            type: String,
            enum: ['daily', 'weekly', 'monthly']
        },
        interval: Number,
        endDate: Date
    },
    reminderSettings: {
        isEnabled: {
            type: Boolean,
            default: true
        },
        reminderTime: {
            type: Number,
            default: 30 // minutes before event
        },
        reminderMethod: {
            type: String,
            enum: ['email', 'push', 'both'],
            default: 'email'
        },
        hasReminded: {
            type: Boolean,
            default: false
        }
    },
    status: {
        type: String,
        enum: ['scheduled', 'completed', 'cancelled', 'missed'],
        default: 'scheduled'
    },
    calendarEventId: String, // For integration with Google/Outlook calendar
    isPrepTime: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Indexes
scheduleSchema.index({ user: 1, startTime: 1 });
scheduleSchema.index({ status: 1, startTime: 1 });

const Schedule = mongoose.model('Schedule', scheduleSchema);

module.exports = Schedule;
