import React, { useState, useContext } from 'react';
import { InterviewContext } from '../../contexts/InterviewContext';
import Button from '../common/Button';

/**
 * Domain Selector Component
 * Allows users to select an interview domain and language
 */
const DomainSelector = ({ onNextStep }) => {
    const { setSelectedDomain, setSelectedLanguage } = useContext(InterviewContext);

    // Available domains for interviews
    const domains = [
        { id: 'frontend', name: 'Frontend Development', icon: 'code' },
        { id: 'backend', name: 'Backend Development', icon: 'server' },
        { id: 'devops', name: 'DevOps', icon: 'cogs' },
        { id: 'ui_ux', name: 'UI/UX Design', icon: 'paint-brush' },
        { id: 'cybersecurity', name: 'Cybersecurity', icon: 'shield-alt' },
        { id: 'data_science', name: 'Data Science', icon: 'chart-line' },
        { id: 'mobile', name: 'Mobile Development', icon: 'mobile-alt' },
        { id: 'qa', name: 'Quality Assurance', icon: 'check-circle' },
    ];

    // Available languages for interviews
    const languages = [
        { id: 'english', name: 'English' },
        { id: 'hindi', name: 'Hindi' },
        { id: 'spanish', name: 'Spanish' },
        { id: 'german', name: 'German' },
        { id: 'french', name: 'French' },
    ];

    // Local state for selected values
    const [domain, setDomain] = useState('');
    const [language, setLanguage] = useState('english');

    /**
     * Handle domain selection change
     * @param {Object} e Change event
     */
    const handleDomainChange = (e) => {
        setDomain(e.target.value);
    };

    /**
     * Handle language selection change
     * @param {Object} e Change event
     */
    const handleLanguageChange = (e) => {
        setLanguage(e.target.value);
    };

    /**
     * Handle form submission
     * Updates context with selected values and moves to next step
     */
    const handleSubmit = (e) => {
        e.preventDefault();

        if (!domain) {
            // Show validation error
            return;
        }

        // Update context with selections
        setSelectedDomain(domain);
        setSelectedLanguage(language);

        // Move to next step in the interview process
        if (onNextStep) {
            onNextStep();
        }
    };

    // Function to render domain icon
    const getDomainIcon = (iconName) => {
        return (
            <i className={`fas fa-${iconName} mr-2`}></i>
        );
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Select Interview Domain</h2>

            <form onSubmit={handleSubmit}>
                <div className="mb-6">
                    <label className="block text-gray-700 text-sm font-bold mb-3">
                        Interview Domain
                    </label>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {domains.map((item) => (
                            <div
                                key={item.id}
                                className={`
                  p-4 border rounded-lg cursor-pointer transition-all
                  ${domain === item.id
                                        ? 'border-indigo-500 bg-indigo-50'
                                        : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                                    }
                `}
                                onClick={() => setDomain(item.id)}
                            >
                                <div className="flex items-center">
                                    <input
                                        type="radio"
                                        name="domain"
                                        value={item.id}
                                        checked={domain === item.id}
                                        onChange={handleDomainChange}
                                        className="h-4 w-4 text-indigo-600"
                                    />
                                    <div className="ml-3">
                                        <div className="flex items-center">
                                            {getDomainIcon(item.icon)}
                                            <span className="font-medium">{item.name}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {!domain && (
                        <p className="text-sm text-red-500 mt-2">
                            Please select an interview domain
                        </p>
                    )}
                </div>

                <div className="mb-6">
                    <label className="block text-gray-700 text-sm font-bold mb-3">
                        Interview Language
                    </label>

                    <select
                        value={language}
                        onChange={handleLanguageChange}
                        className="block w-full bg-white border border-gray-300 rounded-md py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        {languages.map((lang) => (
                            <option key={lang.id} value={lang.id}>
                                {lang.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex justify-end">
                    <Button
                        type="submit"
                        disabled={!domain}
                        variant="primary"
                    >
                        Continue to Interview
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default DomainSelector;
