/**
 * Utility functions for formatting data
 */

/**
 * Format a date string into a human-readable format
 * @param {string|Date} dateString The date to format
 * @param {Object} options Formatting options
 * @param {boolean} options.includeTime Whether to include time in the formatted output
 * @param {boolean} options.includeYear Whether to include year in the formatted output
 * @param {string} options.locale Locale string for formatting (default: browser locale)
 * @returns {string} Formatted date string
 */
export const formatDate = (dateString, options = {}) => {
    if (!dateString) return '';

    const date = new Date(dateString);
    const { includeTime = false, includeYear = true, locale = undefined } = options;

    // Check if date is valid
    if (isNaN(date.getTime())) {
        return '';
    }

    // Format date
    try {
        const dateOptions = {
            month: 'short',
            day: 'numeric',
            year: includeYear ? 'numeric' : undefined
        };

        let formattedDate = date.toLocaleDateString(locale, dateOptions);

        // Add time if requested
        if (includeTime) {
            const timeOptions = {
                hour: '2-digit',
                minute: '2-digit'
            };
            formattedDate += ' at ' + date.toLocaleTimeString(locale, timeOptions);
        }

        return formattedDate;
    } catch (e) {
        console.error('Error formatting date:', e);
        return dateString.toString();
    }
};

/**
 * Format a time duration in seconds into a human-readable format (MM:SS)
 * @param {number} seconds Time duration in seconds
 * @returns {string} Formatted time string
 */
export const formatDuration = (seconds) => {
    if (typeof seconds !== 'number' || isNaN(seconds)) {
        return '00:00';
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
};

/**
 * Format a file size in bytes into a human-readable format
 * @param {number} bytes File size in bytes
 * @param {number} decimals Number of decimal places to show
 * @returns {string} Formatted file size
 */
export const formatFileSize = (bytes, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

/**
 * Format a name to ensure proper capitalization
 * @param {string} name Name to format
 * @returns {string} Properly capitalized name
 */
export const formatName = (name) => {
    if (!name) return '';

    // Split into words by spaces, hyphens, or apostrophes
    return name.split(/[\s-']/)
        .map(word => {
            if (word.length === 0) return '';
            // Handle special case prefixes like 'de', 'von', etc.
            if (/^(de|da|du|la|van|von|der|den)$/i.test(word.toLowerCase())) {
                return word.toLowerCase();
            }
            // Handle McSomething names
            if (/^mc/i.test(word)) {
                return 'Mc' + word.charAt(2).toUpperCase() + word.slice(3).toLowerCase();
            }
            // Regular capitalization
            return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
        })
        .join(' ');
};

/**
 * Format a phone number to a consistent display format
 * @param {string} phoneNumber Phone number to format
 * @param {string} format Format to use (default: US)
 * @returns {string} Formatted phone number
 */
export const formatPhoneNumber = (phoneNumber, format = 'US') => {
    if (!phoneNumber) return '';

    // Remove all non-digit characters
    const cleaned = phoneNumber.replace(/\D/g, '');

    // Format based on country/region
    switch (format) {
        case 'US':
            // Format as: (123) 456-7890
            if (cleaned.length === 10) {
                return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
            }
            // Format as: +1 (123) 456-7890
            else if (cleaned.length === 11 && cleaned.charAt(0) === '1') {
                return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
            }
            break;

        case 'International':
            // Just add the plus sign
            if (cleaned.length > 0) {
                return `+${cleaned}`;
            }
            break;

        default:
            // Default grouping by 3s with spaces
            return cleaned.match(/.{1,3}/g)?.join(' ') || cleaned;
    }

    // Return original if no formatting applied
    return phoneNumber;
};

/**
 * Format a number with thousands separators
 * @param {number} number Number to format
 * @param {number} decimals Number of decimal places
 * @param {string} decimalSeparator Decimal separator character
 * @param {string} thousandsSeparator Thousands separator character
 * @returns {string} Formatted number
 */
export const formatNumber = (
    number,
    decimals = 0,
    decimalSeparator = '.',
    thousandsSeparator = ','
) => {
    if (number === null || number === undefined) return '';

    const num = Number(number);
    if (isNaN(num)) return '';

    const fixed = num.toFixed(decimals);
    const [intPart, decimalPart] = fixed.split('.');

    // Add thousands separators to integer part
    const formattedIntPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousandsSeparator);

    // Return with or without decimal part
    return decimalPart !== undefined
        ? `${formattedIntPart}${decimalSeparator}${decimalPart}`
        : formattedIntPart;
};

/**
 * Truncate text to a specified length with ellipsis
 * @param {string} text Text to truncate
 * @param {number} maxLength Maximum length
 * @param {boolean} addEllipsis Whether to add an ellipsis at the end
 * @returns {string} Truncated text
 */
export const truncateText = (text, maxLength = 100, addEllipsis = true) => {
    if (!text || text.length <= maxLength) return text;

    const truncated = text.slice(0, maxLength).trim();
    return addEllipsis ? truncated + '...' : truncated;
};
