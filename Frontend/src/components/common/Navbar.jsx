import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';

/**
 * Application Navigation Bar
 * Displays navigation links, user authentication status, and mobile menu
 */
const Navbar = () => {
    const { user, isAuthenticated, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    /**
     * Handle user logout
     */
    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    /**
     * Toggle mobile menu visibility
     */
    const toggleMobileMenu = () => {
        setMobileMenuOpen(!mobileMenuOpen);
    };

    return (
        <nav className="bg-indigo-700 text-white shadow-lg">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    {/* Logo and Main Navigation */}
                    <div className="flex items-center">
                        <Link to="/" className="flex-shrink-0 flex items-center">
                            <img
                                className="h-8 w-8"
                                src="/logo.svg"
                                alt="AI Interview Platform"
                            />
                            <span className="ml-2 text-xl font-bold">AI Interview Coach</span>
                        </Link>

                        {/* Desktop Navigation Links */}
                        <div className="hidden md:ml-6 md:flex md:space-x-8">
                            <Link
                                to="/"
                                className="px-3 py-2 rounded-md text-sm font-medium hover:bg-indigo-800"
                            >
                                Home
                            </Link>

                            {isAuthenticated && (
                                <>
                                    <Link
                                        to="/interview"
                                        className="px-3 py-2 rounded-md text-sm font-medium hover:bg-indigo-800"
                                    >
                                        New Interview
                                    </Link>
                                    <Link
                                        to="/dashboard"
                                        className="px-3 py-2 rounded-md text-sm font-medium hover:bg-indigo-800"
                                    >
                                        Dashboard
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Authentication Buttons */}
                    <div className="hidden md:flex md:items-center md:ml-6">
                        {isAuthenticated ? (
                            <div className="flex items-center space-x-4">
                                <Link
                                    to="/profile"
                                    className="px-3 py-2 rounded-md text-sm font-medium hover:bg-indigo-800"
                                >
                                    {user?.name || 'Profile'}
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="px-4 py-2 rounded-md bg-indigo-800 hover:bg-indigo-900"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-4">
                                <Link
                                    to="/login"
                                    className="px-4 py-2 rounded-md bg-indigo-800 hover:bg-indigo-900"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="px-4 py-2 rounded-md bg-white text-indigo-700 hover:bg-gray-200"
                                >
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="flex md:hidden">
                        <button
                            onClick={toggleMobileMenu}
                            className="inline-flex items-center justify-center p-2 rounded-md text-white hover:bg-indigo-800 focus:outline-none"
                        >
                            <span className="sr-only">Open main menu</span>
                            {/* Hamburger icon */}
                            <svg
                                className={`${mobileMenuOpen ? 'hidden' : 'block'} h-6 w-6`}
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                            {/* Close icon */}
                            <svg
                                className={`${mobileMenuOpen ? 'block' : 'hidden'} h-6 w-6`}
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <div className={`${mobileMenuOpen ? 'block' : 'hidden'} md:hidden`}>
                <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                    <Link
                        to="/"
                        className="block px-3 py-2 rounded-md text-base font-medium hover:bg-indigo-800"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        Home
                    </Link>

                    {isAuthenticated && (
                        <>
                            <Link
                                to="/interview"
                                className="block px-3 py-2 rounded-md text-base font-medium hover:bg-indigo-800"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                New Interview
                            </Link>
                            <Link
                                to="/dashboard"
                                className="block px-3 py-2 rounded-md text-base font-medium hover:bg-indigo-800"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Dashboard
                            </Link>
                            <Link
                                to="/profile"
                                className="block px-3 py-2 rounded-md text-base font-medium hover:bg-indigo-800"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Profile
                            </Link>
                            <button
                                onClick={() => {
                                    handleLogout();
                                    setMobileMenuOpen(false);
                                }}
                                className="w-full text-left px-3 py-2 rounded-md text-base font-medium hover:bg-indigo-800"
                            >
                                Logout
                            </button>
                        </>
                    )}

                    {!isAuthenticated && (
                        <>
                            <Link
                                to="/login"
                                className="block px-3 py-2 rounded-md text-base font-medium hover:bg-indigo-800"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="block px-3 py-2 rounded-md text-base font-medium hover:bg-indigo-800"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Sign Up
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
