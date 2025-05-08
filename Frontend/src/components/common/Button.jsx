import React from 'react';

/**
 * Reusable Button Component
 * Configurable button with variants and loading state
 * 
 * @param {Object} props Component props
 * @param {string} [props.variant='primary'] Button style variant ('primary', 'secondary', 'outline', 'danger')
 * @param {string} [props.size='medium'] Button size ('small', 'medium', 'large')
 * @param {boolean} [props.isLoading=false] Whether the button is in loading state
 * @param {boolean} [props.fullWidth=false] Whether the button should take full width
 * @param {boolean} [props.disabled=false] Whether the button is disabled
 * @param {Function} props.onClick Click handler function
 * @param {React.ReactNode} props.children Button content
 * @param {string} [props.className] Additional CSS class names
 * @param {Object} props.rest Additional props to pass to the button element
 */
const Button = ({
    variant = 'primary',
    size = 'medium',
    isLoading = false,
    fullWidth = false,
    disabled = false,
    onClick,
    children,
    className = '',
    ...rest
}) => {
    // Base button styles
    const baseStyles = 'rounded-md font-medium focus:outline-none transition duration-200 flex items-center justify-center';

    // Variant styles
    const variantStyles = {
        primary: 'bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500',
        secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-2 focus:ring-offset-2 focus:ring-gray-500',
        outline: 'bg-transparent border border-indigo-600 text-indigo-600 hover:bg-indigo-50',
        danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-2 focus:ring-offset-2 focus:ring-red-500',
    };

    // Size styles
    const sizeStyles = {
        small: 'px-3 py-1.5 text-sm',
        medium: 'px-4 py-2',
        large: 'px-6 py-3 text-lg',
    };

    // Width styles
    const widthStyles = fullWidth ? 'w-full' : '';

    // Disabled and loading styles
    const stateStyles = (disabled || isLoading)
        ? 'opacity-70 cursor-not-allowed'
        : 'cursor-pointer';

    // Combined styles
    const buttonStyles = `
    ${baseStyles}
    ${variantStyles[variant] || variantStyles.primary}
    ${sizeStyles[size] || sizeStyles.medium}
    ${widthStyles}
    ${stateStyles}
    ${className}
  `;

    return (
        <button
            className={buttonStyles}
            disabled={disabled || isLoading}
            onClick={onClick}
            {...rest}
        >
            {isLoading ? (
                <div className="flex items-center justify-center">
                    <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                    >
                        <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                        ></circle>
                        <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                    </svg>
                    Loading...
                </div>
            ) : (
                children
            )}
        </button>
    );
};

export default Button;
