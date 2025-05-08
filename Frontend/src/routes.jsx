import React from 'react';
import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';

// Page imports
import HomePage from './pages/HomePage';
import InterviewPage from './pages/InterviewPage';
import FeedbackPage from './pages/FeedbackPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';

/**
 * Application Routes Configuration
 * Centralizes all route definitions for easier management
 * @returns {JSX.Element} Routes component with all application routes
 */
const AppRoutes = () => {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />

            {/* Protected Routes - Require Authentication */}
            <Route element={<ProtectedRoute />}>
                <Route path="/interview" element={<InterviewPage />} />
                <Route path="/interview/:domainId" element={<InterviewPage />} />
                <Route path="/feedback/:interviewId" element={<FeedbackPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/profile" element={<ProfilePage />} />
            </Route>

            {/* 404 - Not Found */}
            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
};

export default AppRoutes;
