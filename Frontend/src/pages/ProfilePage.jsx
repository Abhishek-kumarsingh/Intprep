import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import Button from '../components/common/Button';

/**
 * Profile Page Component
 * User profile management and settings
 */
const ProfilePage = () => {
    const { user, updateProfile, changePassword, logout } = useContext(AuthContext);

    // Profile form state
    const [profileData, setProfileData] = useState({
        name: '',
        email: '',
        phone: '',
        preferredLanguage: '',
        preferredDomains: []
    });

    // Password change form state
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: ''
    });

    // Notification settings
    const [notifications, setNotifications] = useState({
        email: true,
        sms: false,
        reminders: true,
        marketing: false
    });

    // Form states
    const [isProfileUpdating, setIsProfileUpdating] = useState(false);
    const [isPasswordUpdating, setIsPasswordUpdating] = useState(false);
    const [profileError, setProfileError] = useState(null);
    const [passwordError, setPasswordError] = useState(null);
    const [profileSuccess, setProfileSuccess] = useState(false);
    const [passwordSuccess, setPasswordSuccess] = useState(false);

    // Available languages and domains for selection
    const availableLanguages = ['English', 'Hindi', 'Spanish', 'German', 'French'];
    const availableDomains = [
        { id: 'frontend', name: 'Frontend Development' },
        { id: 'backend', name: 'Backend Development' },
        { id: 'devops', name: 'DevOps' },
        { id: 'ui_ux', name: 'UI/UX Design' },
        { id: 'cybersecurity', name: 'Cybersecurity' },
        { id: 'data_science', name: 'Data Science' },
        { id: 'mobile', name: 'Mobile Development' },
        { id: 'qa', name: 'Quality Assurance' }
    ];

    /**
     * Load user data when component mounts
     */
    useEffect(() => {
        if (user) {
            setProfileData({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                preferredLanguage: user.preferredLanguage || 'English',
                preferredDomains: user.preferredDomains || []
            });

            if (user.notifications) {
                setNotifications(user.notifications);
            }
        }
    }, [user]);

    /**
     * Handle profile form changes
     * @param {Object} e Change event
     */
    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfileData({
            ...profileData,
            [name]: value
        });

        // Clear success message on change
        if (profileSuccess) {
            setProfileSuccess(false);
        }
    };

    /**
     * Handle domain selection changes
     * @param {string} domainId ID of the domain to toggle
     */
    const handleDomainToggle = (domainId) => {
        const currentDomains = [...profileData.preferredDomains];

        if (currentDomains.includes(domainId)) {
            // Remove domain if already selected
            const updatedDomains = currentDomains.filter(id => id !== domainId);
            setProfileData({
                ...profileData,
                preferredDomains: updatedDomains
            });
        } else {
            // Add domain if not already selected
            setProfileData({
                ...profileData,
                preferredDomains: [...currentDomains, domainId]
            });
        }

        // Clear success message on change
        if (profileSuccess) {
            setProfileSuccess(false);
        }
    };

    /**
     * Handle password form changes
     * @param {Object} e Change event
     */
    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData({
            ...passwordData,
            [name]: value
        });

        // Clear success message on change
        if (passwordSuccess) {
            setPasswordSuccess(false);
        }
    };

    /**
     * Handle notification setting changes
     * @param {Object} e Change event
     */
    const handleNotificationChange = (e) => {
        const { name, checked } = e.target;
        setNotifications({
            ...notifications,
            [name]: checked
        });
    };

    /**
     * Submit profile update form
     * @param {Object} e Submit event
     */
    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setIsProfileUpdating(true);
        setProfileError(null);
        setProfileSuccess(false);

        try {
            await updateProfile({
                ...profileData,
                notifications
            });

            setProfileSuccess(true);
        } catch (err) {
            setProfileError(err.message || 'Failed to update profile');
            console.error('Profile update error:', err);
        } finally {
            setIsProfileUpdating(false);
        }
    };

    /**
     * Submit password change form
     * @param {Object} e Submit event
     */
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        // Validate passwords match
        if (passwordData.newPassword !== passwordData.confirmNewPassword) {
            setPasswordError('New passwords do not match');
            return;
        }

        // Validate password length
        if (passwordData.newPassword.length < 8) {
            setPasswordError('Password must be at least 8 characters long');
            return;
        }

        setIsPasswordUpdating(true);
        setPasswordError(null);
        setPasswordSuccess(false);

        try {
            await changePassword(
                passwordData.currentPassword,
                passwordData.newPassword
            );

            // Reset form
            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmNewPassword: ''
            });

            setPasswordSuccess(true);
        } catch (err) {
            setPasswordError(err.message || 'Failed to change password');
            console.error('Password change error:', err);
        } finally {
            setIsPasswordUpdating(false);
        }
    };

    /**
     * Handle account deletion
     */
    const handleDeleteAccount = () => {
        // Show confirmation dialog
        const confirmed = window.confirm(
            'Are you sure you want to delete your account? This action is permanent and cannot be undone.'
        );

        if (confirmed) {
            // Implement account deletion
            console.log('Delete account - implementation required');
            // After deletion, log out the user
            logout();
        }
    };

    return (
        <div className="bg-gray-50 min-h-screen py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-8">
                    Your Profile
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Sidebar */}
                    <div className="md:col-span-1">
                        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                            <div className="flex flex-col items-center">
                                <div className="h-24 w-24 rounded-full bg-indigo-100 flex items-center justify-center mb-4">
                                    <span className="text-indigo-700 font-bold text-2xl">
                                        {user?.name?.charAt(0) || 'U'}
                                    </span>
                                </div>
                                <h2 className="text-xl font-semibold text-gray-800 mb-1">
                                    {user?.name || 'User'}
                                </h2>
                                <p className="text-gray-600 text-sm mb-4">
                                    {user?.email || ''}
                                </p>
                                <div className="w-full border-t border-gray-200 pt-4">
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-gray-500">Member Since</span>
                                        <span className="text-gray-800">
                                            {user?.createdAt
                                                ? new Date(user.createdAt).toLocaleDateString()
                                                : 'N/A'
                                            }
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-gray-500">Interviews</span>
                                        <span className="text-gray-800">{user?.interviewCount || 0}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Average Score</span>
                                        <span className="text-gray-800">{user?.averageScore || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                Account Actions
                            </h3>
                            <div className="space-y-4">
                                <Button
                                    variant="outline"
                                    fullWidth
                                    onClick={() => window.location.href = '/dashboard'}
                                >
                                    Go to Dashboard
                                </Button>

                                <Button
                                    variant="outline"
                                    fullWidth
                                    onClick={() => logout()}
                                >
                                    Log Out
                                </Button>

                                <Button
                                    variant="danger"
                                    fullWidth
                                    onClick={handleDeleteAccount}
                                >
                                    Delete Account
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="md:col-span-2">
                        {/* Profile Form */}
                        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                            <h2 className="text-xl font-semibold text-gray-800 mb-4">
                                Profile Information
                            </h2>

                            <form onSubmit={handleProfileSubmit}>
                                {/* Profile success message */}
                                {profileSuccess && (
                                    <div className="bg-green-50 border border-green-200 text-green-800 rounded-md p-4 mb-4">
                                        Profile updated successfully!
                                    </div>
                                )}

                                {/* Profile error message */}
                                {profileError && (
                                    <div className="bg-red-50 border border-red-200 text-red-800 rounded-md p-4 mb-4">
                                        {profileError}
                                    </div>
                                )}

                                <div className="grid grid-cols-1 gap-6">
                                    {/* Name */}
                                    <div>
                                        <label
                                            htmlFor="name"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            id="name"
                                            name="name"
                                            value={profileData.name}
                                            onChange={handleProfileChange}
                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                            required
                                        />
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            value={profileData.email}
                                            onChange={handleProfileChange}
                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                            required
                                        />
                                    </div>

                                    {/* Phone */}
                                    <div>
                                        <label
                                            htmlFor="phone"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Phone Number (optional)
                                        </label>
                                        <input
                                            type="tel"
                                            id="phone"
                                            name="phone"
                                            value={profileData.phone}
                                            onChange={handleProfileChange}
                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                        />
                                    </div>

                                    {/* Preferred Language */}
                                    <div>
                                        <label
                                            htmlFor="preferredLanguage"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Preferred Interview Language
                                        </label>
                                        <select
                                            id="preferredLanguage"
                                            name="preferredLanguage"
                                            value={profileData.preferredLanguage}
                                            onChange={handleProfileChange}
                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                        >
                                            {availableLanguages.map((language) => (
                                                <option key={language} value={language}>
                                                    {language}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Preferred Domains */}
                                    <div>
                                        <label
                                            className="block text-sm font-medium text-gray-700 mb-2"
                                        >
                                            Preferred Interview Domains
                                        </label>
                                        <div className="grid grid-cols-2 gap-3">
                                            {availableDomains.map((domain) => (
                                                <div key={domain.id} className="flex items-center">
                                                    <input
                                                        id={`domain-${domain.id}`}
                                                        type="checkbox"
                                                        checked={profileData.preferredDomains.includes(domain.id)}
                                                        onChange={() => handleDomainToggle(domain.id)}
                                                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                                    />
                                                    <label
                                                        htmlFor={`domain-${domain.id}`}
                                                        className="ml-2 block text-sm text-gray-700"
                                                    >
                                                        {domain.name}
                                                    </label>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Notification Settings */}
                                    <div>
                                        <h3 className="text-md font-medium text-gray-700 mb-2">
                                            Notification Settings
                                        </h3>

                                        <div className="space-y-3">
                                            <div className="flex items-center">
                                                <input
                                                    id="notification-email"
                                                    name="email"
                                                    type="checkbox"
                                                    checked={notifications.email}
                                                    onChange={handleNotificationChange}
                                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                                />
                                                <label
                                                    htmlFor="notification-email"
                                                    className="ml-2 block text-sm text-gray-700"
                                                >
                                                    Email notifications
                                                </label>
                                            </div>

                                            <div className="flex items-center">
                                                <input
                                                    id="notification-sms"
                                                    name="sms"
                                                    type="checkbox"
                                                    checked={notifications.sms}
                                                    onChange={handleNotificationChange}
                                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                                />
                                                <label
                                                    htmlFor="notification-sms"
                                                    className="ml-2 block text-sm text-gray-700"
                                                >
                                                    SMS notifications
                                                </label>
                                            </div>

                                            <div className="flex items-center">
                                                <input
                                                    id="notification-reminders"
                                                    name="reminders"
                                                    type="checkbox"
                                                    checked={notifications.reminders}
                                                    onChange={handleNotificationChange}
                                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                                />
                                                <label
                                                    htmlFor="notification-reminders"
                                                    className="ml-2 block text-sm text-gray-700"
                                                >
                                                    Interview reminders
                                                </label>
                                            </div>

                                            <div className="flex items-center">
                                                <input
                                                    id="notification-marketing"
                                                    name="marketing"
                                                    type="checkbox"
                                                    checked={notifications.marketing}
                                                    onChange={handleNotificationChange}
                                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                                />
                                                <label
                                                    htmlFor="notification-marketing"
                                                    className="ml-2 block text-sm text-gray-700"
                                                >
                                                    Product updates and news
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end">
                                        <Button
                                            type="submit"
                                            variant="primary"
                                            isLoading={isProfileUpdating}
                                            disabled={isProfileUpdating}
                                        >
                                            Save Profile
                                        </Button>
                                    </div>
                                </div>
                            </form>
                        </div>

                        {/* Password Change Form */}
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h2 className="text-xl font-semibold text-gray-800 mb-4">
                                Change Password
                            </h2>

                            <form onSubmit={handlePasswordSubmit}>
                                {/* Password success message */}
                                {passwordSuccess && (
                                    <div className="bg-green-50 border border-green-200 text-green-800 rounded-md p-4 mb-4">
                                        Password updated successfully!
                                    </div>
                                )}

                                {/* Password error message */}
                                {passwordError && (
                                    <div className="bg-red-50 border border-red-200 text-red-800 rounded-md p-4 mb-4">
                                        {passwordError}
                                    </div>
                                )}

                                <div className="grid grid-cols-1 gap-6">
                                    {/* Current Password */}
                                    <div>
                                        <label
                                            htmlFor="currentPassword"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Current Password
                                        </label>
                                        <input
                                            type="password"
                                            id="currentPassword"
                                            name="currentPassword"
                                            value={passwordData.currentPassword}
                                            onChange={handlePasswordChange}
                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                            required
                                        />
                                    </div>

                                    {/* New Password */}
                                    <div>
                                        <label
                                            htmlFor="newPassword"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            New Password
                                        </label>
                                        <input
                                            type="password"
                                            id="newPassword"
                                            name="newPassword"
                                            value={passwordData.newPassword}
                                            onChange={handlePasswordChange}
                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                            minLength="8"
                                            required
                                        />
                                        <p className="mt-1 text-xs text-gray-500">
                                            Password must be at least 8 characters long
                                        </p>
                                    </div>

                                    {/* Confirm New Password */}
                                    <div>
                                        <label
                                            htmlFor="confirmNewPassword"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Confirm New Password
                                        </label>
                                        <input
                                            type="password"
                                            id="confirmNewPassword"
                                            name="confirmNewPassword"
                                            value={passwordData.confirmNewPassword}
                                            onChange={handlePasswordChange}
                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                            required
                                        />
                                    </div>

                                    <div className="flex justify-end">
                                        <Button
                                            type="submit"
                                            variant="primary"
                                            isLoading={isPasswordUpdating}
                                            disabled={isPasswordUpdating}
                                        >
                                            Update Password
                                        </Button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
