import React, { useState } from 'react';

/**
 * Skills Display Component
 * Displays and categorizes skills extracted from a resume
 * @param {Object} props Component props
 * @param {Array} props.skills Array of skill objects or strings
 * @param {boolean} props.showCategories Whether to show skill categories
 * @param {boolean} props.editable Whether skills can be edited or removed
 * @param {Function} props.onSkillsChange Callback when skills are changed (if editable)
 * @param {string} props.className Additional CSS classes
 */
const SkillsDisplay = ({
    skills = [],
    showCategories = true,
    editable = false,
    onSkillsChange,
    className = ''
}) => {
    const [newSkill, setNewSkill] = useState('');
    const [skillInput, setSkillInput] = useState(false);

    // Categorize skills
    const categorizeSkills = () => {
        // Predefined categories and their keywords
        const categories = {
            'Programming Languages': ['javascript', 'python', 'java', 'c#', 'c++', 'ruby', 'php', 'swift', 'kotlin', 'go', 'scala', 'typescript', 'rust', 'perl', 'matlab', 'bash', 'r', 'dart'],
            'Frontend': ['html', 'css', 'react', 'angular', 'vue', 'svelte', 'redux', 'jquery', 'bootstrap', 'tailwind', 'sass', 'less', 'webpack', 'material-ui', 'styled-components'],
            'Backend': ['node.js', 'express', 'django', 'flask', 'spring', 'rails', 'laravel', 'fastapi', 'asp.net', 'graphql', 'rest api', 'microservices'],
            'Database': ['sql', 'mysql', 'postgresql', 'mongodb', 'sqlite', 'oracle', 'redis', 'firebase', 'dynamodb', 'cassandra', 'neo4j', 'elasticsearch'],
            'DevOps': ['docker', 'kubernetes', 'aws', 'azure', 'gcp', 'jenkins', 'circleci', 'github actions', 'ansible', 'terraform', 'ci/cd', 'nginx', 'linux', 'bash'],
            'Mobile': ['android', 'ios', 'react native', 'flutter', 'swift', 'kotlin', 'xamarin', 'ionic', 'cordova', 'objective-c'],
            'Design': ['ui/ux', 'figma', 'sketch', 'adobe xd', 'photoshop', 'illustrator', 'invision', 'zeplin', 'principle'],
            'Other': []
        };

        // Convert skills to standard format if needed
        const normalizedSkills = skills.map(skill =>
            typeof skill === 'string' ? { name: skill } : skill
        );

        // Sort skills into categories
        const categorizedSkills = {};
        const uncategorized = [];

        normalizedSkills.forEach(skill => {
            const skillName = skill.name.toLowerCase();
            let categorized = false;

            for (const [category, keywords] of Object.entries(categories)) {
                if (category === 'Other') continue;

                if (keywords.some(keyword => skillName.includes(keyword.toLowerCase()))) {
                    if (!categorizedSkills[category]) {
                        categorizedSkills[category] = [];
                    }
                    categorizedSkills[category].push(skill);
                    categorized = true;
                    break;
                }
            }

            if (!categorized) {
                uncategorized.push(skill);
            }
        });

        // Add uncategorized skills to 'Other'
        if (uncategorized.length > 0) {
            categorizedSkills['Other'] = uncategorized;
        }

        return categorizedSkills;
    };

    /**
     * Add a new skill
     */
    const handleAddSkill = () => {
        if (newSkill.trim() !== '' && editable) {
            const updatedSkills = [...skills, { name: newSkill.trim() }];

            if (onSkillsChange) {
                onSkillsChange(updatedSkills);
            }

            setNewSkill('');
            setSkillInput(false);
        }
    };

    /**
     * Remove a skill
     * @param {number} index Index of skill to remove
     */
    const handleRemoveSkill = (index) => {
        if (editable) {
            const updatedSkills = skills.filter((_, i) => i !== index);

            if (onSkillsChange) {
                onSkillsChange(updatedSkills);
            }
        }
    };

    /**
     * Handle key press on skill input
     * @param {Object} e Keyboard event
     */
    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleAddSkill();
        }
    };

    // Get normalized skill list
    const skillsList = skills.map(skill =>
        typeof skill === 'string' ? { name: skill } : skill
    );

    // Get categorized skills if categories are enabled
    const categorizedSkills = showCategories ? categorizeSkills() : null;

    return (
        <div className={`${className}`}>
            {showCategories && categorizedSkills ? (
                // Display skills by category
                <div className="space-y-6">
                    {Object.entries(categorizedSkills).map(([category, categorySkills]) => (
                        categorySkills.length > 0 && (
                            <div key={category}>
                                <h3 className="text-lg font-medium text-gray-800 mb-2">
                                    {category}
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {categorySkills.map((skill, index) => (
                                        <div
                                            key={`${category}-${index}`}
                                            className={`
                        bg-indigo-100 text-indigo-800 text-sm font-medium px-2.5 py-0.5 rounded
                        ${editable ? 'pr-1 flex items-center' : ''}
                      `}
                                        >
                                            {skill.name}
                                            {editable && (
                                                <button
                                                    onClick={() => handleRemoveSkill(skills.findIndex(s =>
                                                        (typeof s === 'string' ? s : s.name) === skill.name
                                                    ))}
                                                    className="ml-1 text-indigo-600 hover:text-indigo-800 focus:outline-none"
                                                    aria-label="Remove skill"
                                                >
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        className="h-3 w-3"
                                                        viewBox="0 0 20 20"
                                                        fill="currentColor"
                                                    >
                                                        <path
                                                            fillRule="evenodd"
                                                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                                            clipRule="evenodd"
                                                        />
                                                    </svg>
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )
                    ))}
                </div>
            ) : (
                // Display all skills in a single list
                <div className="flex flex-wrap gap-2">
                    {skillsList.map((skill, index) => (
                        <div
                            key={index}
                            className={`
                bg-indigo-100 text-indigo-800 text-sm font-medium px-2.5 py-0.5 rounded
                ${editable ? 'pr-1 flex items-center' : ''}
              `}
                        >
                            {skill.name}
                            {editable && (
                                <button
                                    onClick={() => handleRemoveSkill(index)}
                                    className="ml-1 text-indigo-600 hover:text-indigo-800 focus:outline-none"
                                    aria-label="Remove skill"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-3 w-3"
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Add new skill UI (if editable) */}
            {editable && (
                <div className="mt-4">
                    {skillInput ? (
                        <div className="flex">
                            <input
                                type="text"
                                value={newSkill}
                                onChange={(e) => setNewSkill(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Enter skill name"
                                className="flex-grow mr-2 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                autoFocus
                            />
                            <button
                                onClick={handleAddSkill}
                                className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            >
                                Add
                            </button>
                            <button
                                onClick={() => setSkillInput(false)}
                                className="ml-2 bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                            >
                                Cancel
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => setSkillInput(true)}
                            className="flex items-center text-indigo-600 hover:text-indigo-800"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5 mr-1"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                                />
                            </svg>
                            Add Skill
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default SkillsDisplay;
