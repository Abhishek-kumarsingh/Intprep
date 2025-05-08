import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { InterviewProvider } from './contexts/InterviewContext';
import { FeedbackProvider } from './contexts/FeedbackContext';

// Layout Components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

// Page Components
import HomePage from './pages/HomePage';
import InterviewPage from './pages/InterviewPage';
import FeedbackPage from './pages/FeedbackPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';
import ProtectedRoute from './components/common/ProtectedRoute';

/**
 * Main Application Component
 * Wraps the entire application with necessary context providers
 * and defines the routing structure
 */
function App() {
    return (
        <AuthProvider>
            <InterviewProvider>
                <FeedbackProvider>
                    <div className="app-container min-h-screen flex flex-col">
                        <Navbar />
                        <main className="flex-grow">
                            <Routes>
                                {/* Public Routes */}
                                <Route path="/" element={<HomePage />} />

                                {/* Protected Routes - Require Authentication */}
                                <Route element={<ProtectedRoute />}>
                                    <Route path="/interview" element={<InterviewPage />} />
                                    <Route path="/feedback/:interviewId" element={<FeedbackPage />} />
                                    <Route path="/dashboard" element={<DashboardPage />} />
                                    <Route path="/profile" element={<ProfilePage />} />
                                </Route>

                                {/* 404 - Not Found */}
                                <Route path="*" element={<NotFoundPage />} />
                            </Routes>
                        </main>
                        <Footer />
                    </div>
                </FeedbackProvider>
            </InterviewProvider>
        </AuthProvider>
    );
}

export default App;
