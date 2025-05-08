/**
 * Utility functions for validating data
 */

/**
 * Validate email format
 * @param {string} email Email to validate
 * @returns {boolean} Whether the email is valid
 */
export const isValidEmail = (email) => {
    if (!email) return false;

    // RFC 5322 compliant email regex
    const emailRegex = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return emailRegex.test(email);
};

/**
 * Validate phone number format (basic validation)
 * @param {string} phone Phone number to validate
 * @returns {boolean} Whether the phone number is valid
 */
export const isValidPhoneNumber = (phone) => {
    if (!phone) return false;

    // Remove spaces, dashes, parentheses and other formatting
    const cleaned = phone.replace(/\s+/g, '').replace(/[-()+]/g, '');

    // Check if remaining string has at least 10 digits
    return cleaned.length >= 10 && /^\+?[0-9]+$/.test(cleaned);
};

/**
 * Validate password strength
 * @param {string} password Password to validate
 * @returns {Object} Validation result with strength and feedback
 */
export const validatePassword = (password) => {
    if (!password) {
        return {
            isValid: false,
            strength: 0,
            feedback: 'Password is required'
        };
    }

    const checks = [
        // Length check
        { passed: password.length >= 8, message: 'Password should be at least 8 characters' },

        // Contains lowercase letter
        { passed: /[a-z]/.test(password), message: 'Password should include lowercase letters' },

        // Contains uppercase letter
        { passed: /[A-Z]/.test(password), message: 'Password should include uppercase letters' },

        // Contains number
        { passed: /[0-9]/.test(password), message: 'Password should include numbers' },

        // Contains special character
        { passed: /[^A-Za-z0-9]/.test(password), message: 'Password should include special characters' }
    ];

    // Count passed checks
    const passedChecks = checks.filter(check => check.passed).length;

    // Calculate strength (0-100%)
    const strength = Math.min(100, (passedChecks / checks.length) * 100);

    // Get feedback on failed checks
    const failedChecks = checks.filter(check => !check.passed);
    const feedback = failedChecks.length > 0
        ? failedChecks.map(check => check.message)
        : ['Password is strong'];

    return {
        isValid: passedChecks >= 3 && password.length >= 8,
        strength,
        feedback
    };
};

/**
 * Validate URL format
 * @param {string} url URL to validate
 * @returns {boolean} Whether the URL is valid
 */
export const isValidUrl = (url) => {
    if (!url) return false;

    try {
        // Use URL constructor for validation
        new URL(url);
        return true;
    } catch (e) {
        return false;
    }
};

/**
 * Validate file type
 * @param {File} file File to validate
 * @param {Array} allowedTypes Array of allowed MIME types
 * @returns {boolean} Whether the file type is allowed
 */
export const isValidFileType = (file, allowedTypes) => {
    if (!file || !allowedTypes || !allowedTypes.length) return false;

    return allowedTypes.includes(file.type);
};

/**
 * Validate file size
 * @param {File} file File to validate
 * @param {number} maxSizeInBytes Maximum file size in bytes
 * @returns {boolean} Whether the file size is valid
 */
export const isValidFileSize = (file, maxSizeInBytes) => {
    if (!file || !maxSizeInBytes) return false;

    return file.size <= maxSizeInBytes;
};

/**
 * Validate a date is within range
 * @param {Date|string} date Date to validate
 * @param {Date|string} minDate Minimum allowed date
 * @param {Date|string} maxDate Maximum allowed date
 * @returns {boolean} Whether the date is valid and within range
 */
export const isDateInRange = (date, minDate = null, maxDate = null) => {
    // Convert to Date objects
    const dateObj = new Date(date);
    const minDateObj = minDate ? new Date(minDate) : null;
    const maxDateObj = maxDate ? new Date(maxDate) : null;

    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
        return false;
    }

    // Check min date if provided
    if (minDateObj && dateObj < minDateObj) {
        return false;
    }

    // Check max date if provided
    if (maxDateObj && dateObj > maxDateObj) {
        return false;
    }

    return true;
};

/**
 * Validate form field against specified rules
 * @param {*} value Field value
 * @param {Array} rules Array of validation rules
 * @returns {Object} Validation result
 */
export const validateField = (value, rules = []) => {
    // Skip validation if no rules
    if (!rules || rules.length === 0) {
        return { isValid: true, errors: [] };
    }

    const errors = [];

    // Apply each rule
    for (const rule of rules) {
        switch (rule.type) {
            case 'required':
                if (!value || (typeof value === 'string' && value.trim() === '')) {
                    errors.push(rule.message || 'This field is required');
                }
                break;

            case 'email':
                if (value && !isValidEmail(value)) {
                    errors.push(rule.message || 'Please enter a valid email address');
                }
                break;

            case 'phone':
                if (value && !isValidPhoneNumber(value)) {
                    errors.push(rule.message || 'Please enter a valid phone number');
                }
                break;

            case 'minLength':
                if (value && value.length < rule.value) {
                    errors.push(rule.message || `Must be at least ${rule.value} characters`);
                }
                break;

            case 'maxLength':
                if (value && value.length > rule.value) {
                    errors.push(rule.message || `Must be no more than ${rule.value} characters`);
                }
                break;

            case 'pattern':
                if (value && !new RegExp(rule.value).test(value)) {
                    errors.push(rule.message || 'Invalid format');
                }
                break;

            case 'custom':
                if (rule.validator && !rule.validator(value)) {
                    errors.push(rule.message || 'Invalid value');
                }
                break;
        }
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};
