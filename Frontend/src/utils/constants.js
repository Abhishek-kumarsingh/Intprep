/**
 * Application constants
 */

// API endpoints
export const API_ENDPOINTS = {
    AUTH: {
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        LOGOUT: '/auth/logout',
        PROFILE: '/auth/profile',
        VERIFY_EMAIL: '/auth/verify-email',
        FORGOT_PASSWORD: '/auth/forgot-password',
        RESET_PASSWORD: '/auth/reset-password',
        CHANGE_PASSWORD: '/auth/change-password'
    },
    INTERVIEW: {
        BASE: '/interviews',
        DOMAINS: '/interviews/domains',
        LANGUAGES: '/interviews/languages',
        SCHEDULE: '/interviews/schedule',
        QUESTIONS: '/interviews/questions'
    },
    RESUME: {
        BASE: '/resumes',
        PARSE: '/resumes/parse',
        SKILLS: '/resumes/skills',
        GENERATE: '/resumes/generate'
    },
    FEEDBACK: {
        BASE: '/feedback',
        LEARNING_PATH: '/learning-path',
        FOLLOW_UP: '/follow-up'
    }
};

// Interview domains
export const INTERVIEW_DOMAINS = [
    { id: 'frontend', name: 'Frontend Development', icon: 'code' },
    { id: 'backend', name: 'Backend Development', icon: 'server' },
    { id: 'devops', name: 'DevOps', icon: 'cogs' },
    { id: 'ui_ux', name: 'UI/UX Design', icon: 'paint-brush' },
    { id: 'cybersecurity', name: 'Cybersecurity', icon: 'shield-alt' },
    { id: 'data_science', name: 'Data Science', icon: 'chart-line' },
    { id: 'mobile', name: 'Mobile Development', icon: 'mobile-alt' },
    { id: 'qa', name: 'Quality Assurance', icon: 'check-circle' }
];

// Interview languages
export const INTERVIEW_LANGUAGES = [
    { id: 'english', name: 'English', code: 'en-US' },
    { id: 'hindi', name: 'Hindi', code: 'hi-IN' },
    { id: 'spanish', name: 'Spanish', code: 'es-ES' },
    { id: 'german', name: 'German', code: 'de-DE' },
    { id: 'french', name: 'French', code: 'fr-FR' }
];

// Interview status options
export const INTERVIEW_STATUS = {
    NOT_STARTED: 'not-started',
    IN_PROGRESS: 'in-progress',
    COMPLETED: 'completed',
    SCHEDULED: 'scheduled',
    CANCELLED: 'cancelled'
};

// Feedback score categories and their descriptions
export const SCORE_CATEGORIES = {
    TECHNICAL: {
        name: 'Technical Skills',
        descriptions: {
            EXCELLENT: 'Demonstrates deep understanding and mastery of technical concepts',
            GOOD: 'Shows solid understanding of technical concepts with minor gaps',
            AVERAGE: 'Has basic understanding of technical concepts with some gaps',
            POOR: 'Limited understanding of fundamental technical concepts'
        }
    },
    COMMUNICATION: {
        name: 'Communication Skills',
        descriptions: {
            EXCELLENT: 'Articulates ideas clearly, concisely, and effectively',
            GOOD: 'Communicates ideas well with occasional clarity issues',
            AVERAGE: 'Gets main points across but with some difficulty or confusion',
            POOR: 'Struggles to express ideas clearly and coherently'
        }
    },
    ENGLISH: {
        name: 'English Proficiency',
        descriptions: {
            EXCELLENT: 'Near-native fluency with excellent grammar and pronunciation',
            GOOD: 'Good command with minor issues in grammar or pronunciation',
            AVERAGE: 'Functional command with noticeable issues that don\'t impede understanding',
            POOR: 'Limited command with significant issues that affect understanding'
        }
    }
};

// CEFR English proficiency levels and descriptions
export const CEFR_LEVELS = {
    A1: {
        name: 'Beginner',
        description: 'Can understand and use familiar everyday expressions and very basic phrases'
    },
    A2: {
        name: 'Elementary',
        description: 'Can communicate in simple and routine tasks requiring a simple and direct exchange of information'
    },
    B1: {
        name: 'Intermediate',
        description: 'Can deal with most situations likely to arise while traveling in an area where the language is spoken'
    },
    B2: {
        name: 'Upper Intermediate',
        description: 'Can interact with a degree of fluency and spontaneity that makes regular interaction with native speakers possible'
    },
    C1: {
        name: 'Advanced',
        description: 'Can express ideas fluently and spontaneously without much obvious searching for expressions'
    },
    C2: {
        name: 'Proficient',
        description: 'Can express themselves spontaneously, very fluently and precisely, differentiating finer shades of meaning'
    }
};

// Resume file type constraints
export const RESUME_FILE_TYPES = {
    ALLOWED_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    MAX_SIZE_BYTES: 5 * 1024 * 1024, // 5MB
    EXTENSIONS: ['.pdf', '.doc', '.docx']
};

// Notification types
export const NOTIFICATION_TYPES = {
    EMAIL: 'email',
    SMS: 'sms',
    PUSH: 'push'
};

// Reminder time options (in hours before event)
export const REMINDER_TIMES = [
    { value: 24, label: '24 hours before' },
    { value: 12, label: '12 hours before' },
    { value: 6, label: '6 hours before' },
    { value: 3, label: '3 hours before' },
    { value: 1, label: '1 hour before' },
    { value: 0.5, label: '30 minutes before' },
    { value: 0.25, label: '15 minutes before' }
];

// Error messages
export const ERROR_MESSAGES = {
    NETWORK_ERROR: 'Network error. Please check your internet connection.',
    SERVER_ERROR: 'Server error. Please try again later.',
    AUTH_REQUIRED: 'Authentication required. Please log in.',
    SESSION_EXPIRED: 'Your session has expired. Please log in again.',
    PERMISSION_DENIED: 'Permission denied. You don\'t have access to this resource.',
    INVALID_REQUEST: 'Invalid request. Please check your input and try again.',
    RESOURCE_NOT_FOUND: 'Resource not found.',
    MICROPHONE_ACCESS_DENIED: 'Microphone access denied. Please enable microphone access in your browser settings.',
    FILE_TOO_LARGE: 'File is too large. Maximum allowed size is 5MB.',
    INVALID_FILE_TYPE: 'Invalid file type. Allowed types are PDF, DOC, and DOCX.'
};

// Theme colors (for UI customization)
export const THEME_COLORS = {
    PRIMARY: {
        50: '#eef2ff',
        100: '#e0e7ff',
        200: '#c7d2fe',
        300: '#a5b4fc',
        400: '#818cf8',
        500: '#6366f1',
        600: '#4f46e5',
        700: '#4338ca',
        800: '#3730a3',
        900: '#312e81'
    },
    SECONDARY: {
        50: '#f0fdfa',
        100: '#ccfbf1',
        200: '#99f6e4',
        300: '#5eead4',
        400: '#2dd4bf',
        500: '#14b8a6',
        600: '#0d9488',
        700: '#0f766e',
        800: '#115e59',
        900: '#134e4a'
    },
    DANGER: {
        50: '#fef2f2',
        100: '#fee2e2',
        200: '#fecaca',
        300: '#fca5a5',
        400: '#f87171',
        500: '#ef4444',
        600: '#dc2626',
        700: '#b91c1c',
        800: '#991b1b',
        900: '#7f1d1d'
    },
    SUCCESS: {
        50: '#f0fdf4',
        100: '#dcfce7',
        200: '#bbf7d0',
        300: '#86efac',
        400: '#4ade80',
        500: '#22c55e',
        600: '#16a34a',
        700: '#15803d',
        800: '#166534',
        900: '#14532d'
    }
};

// Default pagination settings
export const PAGINATION = {
    DEFAULT_PAGE_SIZE: 10,
    PAGE_SIZE_OPTIONS: [5, 10, 25, 50, 100]
};

// Local storage keys
export const STORAGE_KEYS = {
    AUTH_TOKEN: 'authToken',
    USER_DATA: 'userData',
    PREFERRED_DOMAIN: 'preferredDomain',
    PREFERRED_LANGUAGE: 'preferredLanguage',
    THEME_SETTING: 'themeSetting',
    TUTORIAL_COMPLETED: 'tutorialCompleted'
};

// Animation durations (in milliseconds)
export const ANIMATIONS = {
    SHORT: 200,
    MEDIUM: 300,
    LONG: 500,
    TYPING_SPEED: 30  // Characters per second for typing animation
};

// Media breakpoints
export const BREAKPOINTS = {
    SM: 640,
    MD: 768,
    LG: 1024,
    XL: 1280,
    XXL: 1536
};

export default {
    API_ENDPOINTS,
    INTERVIEW_DOMAINS,
    INTERVIEW_LANGUAGES,
    INTERVIEW_STATUS,
    SCORE_CATEGORIES,
    CEFR_LEVELS,
    RESUME_FILE_TYPES,
    NOTIFICATION_TYPES,
    REMINDER_TIMES,
    ERROR_MESSAGES,
    THEME_COLORS,
    PAGINATION,
    STORAGE_KEYS,
    ANIMATIONS,
    BREAKPOINTS
};
