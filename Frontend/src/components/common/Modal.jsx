import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';

/**
 * Modal Component
 * A reusable modal dialog component with backdrop and close functionality
 * @param {Object} props Component props
 * @param {boolean} props.isOpen Controls if modal is visible
 * @param {Function} props.onClose Function to call when modal should close
 * @param {string} props.title Modal title
 * @param {React.ReactNode} props.children Modal content
 * @param {string} props.size Modal size ('sm', 'md', 'lg', 'xl')
 * @param {boolean} props.showClose Whether to show the close button
 * @param {string} props.className Additional CSS classes for the modal
 */
const Modal = ({
    isOpen,
    onClose,
    title,
    children,
    size = 'md',
    showClose = true,
    className = '',
}) => {
    // Prevent body scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }

        return () => {
            document.body.style.overflow = 'auto';
        };
    }, [isOpen]);

    // Close modal on ESC key press
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            window.addEventListener('keydown', handleEsc);
        }

        return () => {
            window.removeEventListener('keydown', handleEsc);
        };
    }, [isOpen, onClose]);

    // Size classes for the modal
    const sizeClasses = {
        sm: 'max-w-md',
        md: 'max-w-lg',
        lg: 'max-w-2xl',
        xl: 'max-w-4xl',
        full: 'max-w-full mx-4',
    };

    // Don't render anything if modal is closed
    if (!isOpen) return null;

    // Portal modal to body to avoid z-index issues
    return ReactDOM.createPortal(
        <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
                onClick={onClose}
                aria-hidden="true"
            ></div>

            {/* Modal Container */}
            <div className="flex items-center justify-center min-h-screen p-4">
                {/* Modal Content */}
                <div
                    className={`bg-white rounded-lg shadow-xl transform transition-all w-full ${sizeClasses[size]} relative ${className}`}
                    onClick={(e) => e.stopPropagation()}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="modal-title"
                >
                    {/* Modal Header */}
                    {title && (
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h3
                                className="text-lg font-semibold text-gray-800"
                                id="modal-title"
                            >
                                {title}
                            </h3>

                            {showClose && (
                                <button
                                    type="button"
                                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                                    onClick={onClose}
                                    aria-label="Close"
                                >
                                    <svg
                                        className="h-6 w-6"
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M6 18L18 6M6 6l12 12"
                                        />
                                    </svg>
                                </button>
                            )}
                        </div>
                    )}

                    {/* Modal Body */}
                    <div className={title ? 'p-6' : 'p-6'}>
                        {children}
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default Modal;
