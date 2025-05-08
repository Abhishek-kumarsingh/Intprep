import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/common/Button';

/**
 * Home Page Component
 * Landing page with information about the AI Interview & Coaching Platform
 */
const HomePage = () => {
    return (
        <div className="bg-gray-50 min-h-screen">
            {/* Hero Section */}
            <div className="bg-indigo-700 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
                    <div className="lg:flex lg:items-center lg:justify-between">
                        <div className="lg:w-1/2">
                            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl mb-6">
                                Master Your Interview Skills with AI
                            </h1>
                            <p className="text-xl text-indigo-100 mb-8">
                                Practice, receive feedback, and improve with our AI-powered interview coach. Get personalized assessments for technical skills and communication in any domain.
                            </p>
                            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                                <Link to="/interview">
                                    <Button variant="primary" className="bg-white text-indigo-700 hover:bg-indigo-50 px-8 py-3 text-lg">
                                        Start an Interview
                                    </Button>
                                </Link>
                                <Link to="/register">
                                    <Button variant="outline" className="border-white text-white hover:bg-indigo-600 px-8 py-3 text-lg">
                                        Create Account
                                    </Button>
                                </Link>
                            </div>
                        </div>
                        <div className="hidden lg:block lg:w-1/2 lg:pl-8">
                            <img
                                src="/images/interview-illustration.svg"
                                alt="AI Interview Illustration"
                                className="w-full"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                        Perfect Your Interview Skills
                    </h2>
                    <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
                        Our AI-powered platform provides a comprehensive interview experience with real-time feedback and personalized learning paths.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {/* Feature 1 */}
                    <div className="bg-white rounded-lg shadow-md p-6 flex flex-col items-center text-center">
                        <div className="bg-indigo-100 p-3 rounded-full mb-4">
                            <svg
                                className="h-8 w-8 text-indigo-600"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                                />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                            Domain-Specific Interviews
                        </h3>
                        <p className="text-gray-600">
                            Choose from multiple domains including Frontend, Backend, DevOps, UI/UX, Cybersecurity, and more.
                        </p>
                    </div>

                    {/* Feature 2 */}
                    <div className="bg-white rounded-lg shadow-md p-6 flex flex-col items-center text-center">
                        <div className="bg-indigo-100 p-3 rounded-full mb-4">
                            <svg
                                className="h-8 w-8 text-indigo-600"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                                />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                            Resume-Based Questions
                        </h3>
                        <p className="text-gray-600">
                            Upload your resume and get personalized questions based on your skills, projects, and experience.
                        </p>
                    </div>

                    {/* Feature 3 */}
                    <div className="bg-white rounded-lg shadow-md p-6 flex flex-col items-center text-center">
                        <div className="bg-indigo-100 p-3 rounded-full mb-4">
                            <svg
                                className="h-8 w-8 text-indigo-600"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
                                />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                            Communication Assessment
                        </h3>
                        <p className="text-gray-600">
                            Get feedback on your English pronunciation, fluency, grammar, and vocabulary with a CEFR rating.
                        </p>
                    </div>

                    {/* Feature 4 */}
                    <div className="bg-white rounded-lg shadow-md p-6 flex flex-col items-center text-center">
                        <div className="bg-indigo-100 p-3 rounded-full mb-4">
                            <svg
                                className="h-8 w-8 text-indigo-600"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                                />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                            Detailed Feedback
                        </h3>
                        <p className="text-gray-600">
                            Receive comprehensive feedback on your technical knowledge, communication skills, and areas for improvement.
                        </p>
                    </div>

                    {/* Feature 5 */}
                    <div className="bg-white rounded-lg shadow-md p-6 flex flex-col items-center text-center">
                        <div className="bg-indigo-100 p-3 rounded-full mb-4">
                            <svg
                                className="h-8 w-8 text-indigo-600"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                                />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                            Personalized Learning Path
                        </h3>
                        <p className="text-gray-600">
                            Get a customized learning plan with resources, exercises, and activities to improve your skills.
                        </p>
                    </div>

                    {/* Feature 6 */}
                    <div className="bg-white rounded-lg shadow-md p-6 flex flex-col items-center text-center">
                        <div className="bg-indigo-100 p-3 rounded-full mb-4">
                            <svg
                                className="h-8 w-8 text-indigo-600"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                            Follow-up Interviews
                        </h3>
                        <p className="text-gray-600">
                            Schedule follow-up interviews to track your progress and continue improving your skills over time.
                        </p>
                    </div>
                </div>
            </div>

            {/* How It Works Section */}
            <div className="bg-gray-100 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                            How It Works
                        </h2>
                        <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
                            Start improving your interview skills in just a few simple steps.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        {/* Step 1 */}
                        <div className="relative">
                            <div className="bg-white rounded-lg shadow-md p-6 relative z-10">
                                <div className="bg-indigo-600 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold mb-4">
                                    1
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">
                                    Choose Your Domain
                                </h3>
                                <p className="text-gray-600">
                                    Select the technical domain you want to practice interviewing for.
                                </p>
                            </div>
                            <div className="hidden md:block absolute top-1/2 left-full w-16 h-1 bg-indigo-200 transform -translate-y-1/2"></div>
                        </div>

                        {/* Step 2 */}
                        <div className="relative">
                            <div className="bg-white rounded-lg shadow-md p-6 relative z-10">
                                <div className="bg-indigo-600 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold mb-4">
                                    2
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">
                                    Upload Your Resume
                                </h3>
                                <p className="text-gray-600">
                                    Optionally upload your resume for personalized interview questions.
                                </p>
                            </div>
                            <div className="hidden md:block absolute top-1/2 left-full w-16 h-1 bg-indigo-200 transform -translate-y-1/2"></div>
                        </div>
                        {/* Step 3 */}
                        <div className="relative">
                            <div className="bg-white rounded-lg shadow-md p-6 relative z-10">
                                <div className="bg-indigo-600 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold mb-4">
                                    3
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">
                                    Complete the Interview
                                </h3>
                                <p className="text-gray-600">
                                    Answer questions using voice responses with our AI interviewer.
                                </p>
                            </div>
                            <div className="hidden md:block absolute top-1/2 left-full w-16 h-1 bg-indigo-200 transform -translate-y-1/2"></div>
                        </div>

                        {/* Step 4 */}
                        <div className="relative">
                            <div className="bg-white rounded-lg shadow-md p-6 relative z-10">
                                <div className="bg-indigo-600 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold mb-4">
                                    4
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">
                                    Get Feedback & Improve
                                </h3>
                                <p className="text-gray-600">
                                    Receive detailed feedback and follow a personalized learning path.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Testimonials Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                        What Our Users Say
                    </h2>
                    <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
                        Join thousands of professionals who have improved their interview skills with our platform.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Testimonial 1 */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex items-center mb-4">
                            <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center mr-4">
                                <span className="text-indigo-700 font-bold text-xl">A</span>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">Anika Singh</h4>
                                <p className="text-gray-600 text-sm">Frontend Developer</p>
                            </div>
                        </div>
                        <div className="text-yellow-400 flex mb-3">
                            {[...Array(5)].map((_, i) => (
                                <svg key={i} className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118l-2.8-2.034c-.783-.57-.38-1.81.588-1.81h3.462a1 1 0 00.95-.69l1.07-3.292z" />
                                </svg>
                            ))}
                        </div>
                        <p className="text-gray-700 italic">
                            "The feedback I received was incredibly detailed. The AI identified specific areas where I needed to improve my technical explanations, and the personalized learning path helped me prepare for my next interview. I landed my dream job at a major tech company!"
                        </p>
                    </div>

                    {/* Testimonial 2 */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex items-center mb-4">
                            <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center mr-4">
                                <span className="text-indigo-700 font-bold text-xl">R</span>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">Rahul Patel</h4>
                                <p className="text-gray-600 text-sm">DevOps Engineer</p>
                            </div>
                        </div>
                        <div className="text-yellow-400 flex mb-3">
                            {[...Array(5)].map((_, i) => (
                                <svg key={i} className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118l-2.8-2.034c-.783-.57-.38-1.81.588-1.81h3.462a1 1 0 00.95-.69l1.07-3.292z" />
                                </svg>
                            ))}
                        </div>
                        <p className="text-gray-700 italic">
                            "As a non-native English speaker, I was worried about my communication skills during interviews. The English assessment feature gave me specific tips to improve my pronunciation and fluency. After three follow-up interviews, I saw significant improvement!"
                        </p>
                    </div>

                    {/* Testimonial 3 */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex items-center mb-4">
                            <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center mr-4">
                                <span className="text-indigo-700 font-bold text-xl">M</span>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">Maria Rodriguez</h4>
                                <p className="text-gray-600 text-sm">UX Designer</p>
                            </div>
                        </div>
                        <div className="text-yellow-400 flex mb-3">
                            {[...Array(5)].map((_, i) => (
                                <svg key={i} className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118l-2.8-2.034c-.783-.57-.38-1.81.588-1.81h3.462a1 1 0 00.95-.69l1.07-3.292z" />
                                </svg>
                            ))}
                        </div>
                        <p className="text-gray-700 italic">
                            "The domain-specific questions for UI/UX were spot on! They covered user research, wireframing, and design thinking processes. The interviewer adapted based on my resume experience with specific projects. Incredibly realistic practice!"
                        </p>
                    </div>
                </div>
            </div>

            {/* CTA Section */}
            <div className="bg-indigo-700 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                    <div className="text-center">
                        <h2 className="text-3xl font-extrabold sm:text-4xl mb-6">
                            Ready to Ace Your Next Interview?
                        </h2>
                        <p className="text-xl text-indigo-100 mb-8 max-w-3xl mx-auto">
                            Start practicing with our AI interviewer today and get personalized feedback to improve your skills.
                        </p>
                        <div className="inline-flex rounded-md shadow">
                            <Link to="/register">
                                <Button
                                    variant="primary"
                                    className="bg-white text-indigo-700 hover:bg-indigo-50 px-8 py-3 text-lg"
                                >
                                    Get Started Free
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* FAQ Section */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                        Frequently Asked Questions
                    </h2>
                </div>

                <div className="space-y-8">
                    {/* FAQ Item 1 */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                            How does the AI interviewer work?
                        </h3>
                        <p className="text-gray-700">
                            Our AI interviewer uses advanced natural language processing to conduct realistic interview conversations. It asks questions based on your selected domain, adapts follow-up questions based on your responses, and analyzes both technical content and communication skills to provide comprehensive feedback.
                        </p>
                    </div>

                    {/* FAQ Item 2 */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                            What domains are supported for interviews?
                        </h3>
                        <p className="text-gray-700">
                            We currently support interviews for Frontend Development, Backend Development, DevOps, UI/UX Design, Cybersecurity, Data Science, Mobile Development, and Quality Assurance. We're continuously adding new domains based on user demand.
                        </p>
                    </div>

                    {/* FAQ Item 3 */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                            How accurate is the English proficiency assessment?
                        </h3>
                        <p className="text-gray-700">
                            Our English assessment technology evaluates pronunciation, fluency, grammar, and vocabulary using the same criteria as standard language tests. It provides a CEFR rating (A1 to C2) similar to formal language assessments like IELTS or TOEFL, with specific suggestions for improvement.
                        </p>
                    </div>

                    {/* FAQ Item 4 */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                            Is my interview data kept confidential?
                        </h3>
                        <p className="text-gray-700">
                            Yes, your privacy is our priority. All interview recordings and transcripts are encrypted and stored securely. We use anonymized data to improve our AI models only if you provide explicit consent. You can delete your interview data at any time from your account settings.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomePage;
