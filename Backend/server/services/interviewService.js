const { Configuration, OpenAIApi } = require('openai');
const aiConfig = require('../config/ai-services');
const Interview = require('../models/Interview');
const logger = require('../utils/logger');

// Initialize OpenAI API
const configuration = new Configuration({
    apiKey: aiConfig.openai.apiKey,
    organization: aiConfig.openai.organization
});
const openai = new OpenAIApi(configuration);

// Generate interview questions
exports.generateQuestions = async ({ domain, jobRole, difficultyLevel, resumeData, count = 5 }) => {
    try {
        // Define types of questions to include
        const questionTypes = ['technical', 'behavioral', 'scenario'];

        let prompt = `Generate ${count} unique interview questions for a ${difficultyLevel} level ${domain} interview`;

        if (jobRole) {
            prompt += ` for a ${jobRole} position`;
        }

        // Add resume context if available
        if (resumeData) {
            prompt += `. Consider the candidate has the following background:\n`;

            if (resumeData.skills && resumeData.skills.length > 0) {
                prompt += `\nSkills: ${resumeData.skills.map(s => s.name).join(', ')}`;
            }

            if (resumeData.workExperience && resumeData.workExperience.length > 0) {
                prompt += `\nWork Experience: ${resumeData.workExperience.map(w => `${w.position} at ${w.company}`).join(', ')}`;
            }

            if (resumeData.education && resumeData.education.length > 0) {
                prompt += `\nEducation: ${resumeData.education.map(e => `${e.degree} in ${e.field} from ${e.institution}`).join(', ')}`;
            }
        }

        prompt += `\n\nInclude a mix of ${questionTypes.join(', ')} questions.`;
        prompt += `\n\nFormat the output as a JSON array with the following structure for each question:
    {
      "questionId": "unique-id",
      "text": "question text",
      "type": "one of: technical, behavioral, scenario",
      "difficulty": "${difficultyLevel}",
      "skills": ["relevant skill 1", "relevant skill 2"]
    }`;

        // Generate questions using GPT
        const response = await openai.createChatCompletion({
            model: aiConfig.openai.modelName,
            messages: [{
                role: 'system',
                content: 'You are an experienced technical interviewer. Create challenging and relevant interview questions.'
            }, {
                role: 'user',
                content: prompt
            }],
            temperature: 0.7,
            max_tokens: 2000,
        });

        const content = response.data.choices[0].message.content;

        // Extract JSON
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        if (!jsonMatch) {
            throw new Error('Failed to parse questions from AI response');
        }

        // Parse questions
        const questions = JSON.parse(jsonMatch[0]);

        // Validate and format questions
        return questions.map(q => ({
            questionId: q.questionId || `q-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            text: q.text,
            type: q.type.toLowerCase(),
            difficulty: q.difficulty || difficultyLevel,
            skills: q.skills || []
        }));
    } catch (error) {
        logger.error('Error generating questions:', error);

        // Return some default questions as fallback
        return generateDefaultQuestions(domain, jobRole, difficultyLevel, count);
    }
};

// Generate additional questions based on previous responses
exports.generateAdditionalQuestions = async ({ domain, jobRole, difficultyLevel, previousQuestions, previousResponses, count = 3 }) => {
    try {
        // Get previous question-answer pairs
        const qaPairs = previousResponses.map(response => {
            const question = previousQuestions.find(q => q.questionId === response.questionId);
            if (!question) return null;

            return {
                question: question.text,
                answer: response.transcription,
                type: question.type
            };
        }).filter(Boolean);

        if (qaPairs.length === 0) {
            // If no previous Q&A pairs, just generate new questions
            return this.generateQuestions({ domain, jobRole, difficultyLevel, count });
        }

        let prompt = `Based on the previous interview questions and answers, generate ${count} follow-up questions for a ${difficultyLevel} level ${domain} interview`;

        if (jobRole) {
            prompt += ` for a ${jobRole} position`;
        }

        prompt += `.\n\nPrevious questions and answers:\n`;

        qaPairs.forEach((qa, index) => {
            prompt += `\nQuestion ${index + 1}: ${qa.question}\nAnswer: ${qa.answer}\n`;
        });

        prompt += `\n\nGenerate follow-up questions that dive deeper or explore areas not well covered in the answers.`;
        prompt += `\n\nFormat the output as a JSON array with the following structure for each question:
    {
      "questionId": "unique-id",
      "text": "question text",
      "type": "one of: technical, behavioral, scenario",
      "difficulty": "${difficultyLevel}",
      "skills": ["relevant skill 1", "relevant skill 2"]
    }`;

        // Generate questions using GPT
        const response = await openai.createChatCompletion({
            model: aiConfig.openai.modelName,
            messages: [{
                role: 'system',
                content: 'You are an experienced technical interviewer. Create challenging follow-up questions based on previous responses.'
            }, {
                role: 'user',
                content: prompt
            }],
            temperature: 0.7,
            max_tokens: 2000,
        });

        const content = response.data.choices[0].message.content;

        // Extract JSON
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        if (!jsonMatch) {
            throw new Error('Failed to parse questions from AI response');
        }

        // Parse questions
        const questions = JSON.parse(jsonMatch[0]);

        // Validate and format questions
        return questions.map(q => ({
            questionId: q.questionId || `q-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            text: q.text,
            type: q.type.toLowerCase(),
            difficulty: q.difficulty || difficultyLevel,
            skills: q.skills || []
        }));
    } catch (error) {
        logger.error('Error generating additional questions:', error);

        // Return some default questions as fallback
        return generateDefaultQuestions(domain, jobRole, difficultyLevel, count);
    }
};

// Evaluate interview response
exports.evaluateResponse = async ({ question, response, domain, jobRole }) => {
    try {
        const prompt = `Evaluate the following interview response for a ${domain} ${jobRole || 'position'}:
    
    Question: ${question.text}
    Response: ${response.transcription}
    Response Time: ${response.responseTime} seconds
    
    Provide a brief evaluation of the response, including:
    1. Strengths of the answer
    2. Areas for improvement
    3. A score out of 10
    
    Format the output as a JSON object:
    {
      "score": number,
      "strengths": ["strength 1", "strength 2"],
      "weaknesses": ["weakness 1", "weakness 2"],
      "feedback": "overall feedback"
    }`;

        // Generate evaluation using GPT
        const openaiResponse = await openai.createChatCompletion({
            model: aiConfig.openai.modelName,
            messages: [{
                role: 'system',
                content: 'You are an experienced interviewer providing constructive feedback on interview responses.'
            }, {
                role: 'user',
                content: prompt
            }],
            temperature: 0.3,
            max_tokens: 1000,
        });

        const content = openaiResponse.data.choices[0].message.content;

        // Extract JSON
        const jsonMatch = content.match(/{[\s\S]*}/);
        if (!jsonMatch) {
            throw new Error('Failed to parse evaluation from AI response');
        }

        // Parse evaluation
        const evaluation = JSON.parse(jsonMatch[0]);

        return {
            score: evaluation.score,
            strengths: evaluation.strengths || [],
            weaknesses: evaluation.weaknesses || [],
            feedback: evaluation.feedback
        };
    } catch (error) {
        logger.error('Error evaluating response:', error);

        // Return default evaluation as fallback
        return {
            score: 5,
            strengths: ['Attempted to answer the question'],
            weaknesses: ['Could not automatically evaluate response due to an error'],
            feedback: 'We could not automatically evaluate this response. It will be included in your final feedback.'
        };
    }
};

// Generate default questions as fallback
const generateDefaultQuestions = (domain, jobRole, difficultyLevel, count) => {
    const defaultQuestions = [
        {
            questionId: `q-default-1`,
            text: `Describe your experience with ${domain}`,
            type: 'behavioral',
            difficulty: difficultyLevel,
            skills: [domain]
        },
        {
            questionId: `q-default-2`,
            text: `What challenges have you faced in ${domain} projects and how did you overcome them?`,
            type: 'behavioral',
            difficulty: difficultyLevel,
            skills: [domain, 'problem-solving']
        },
        {
            questionId: `q-default-3`,
            text: `Explain a complex concept in ${domain} as if you were talking to a beginner`,
            type: 'technical',
            difficulty: difficultyLevel,
            skills: [domain, 'communication']
        },
        {
            questionId: `q-default-4`,
            text: `How do you stay updated with the latest developments in ${domain}?`,
            type: 'behavioral',
            difficulty: difficultyLevel,
            skills: [domain, 'continuous learning']
        },
        {
            questionId: `q-default-5`,
            text: `Describe a situation where you had to make a critical decision related to ${domain}`,
            type: 'scenario',
            difficulty: difficultyLevel,
            skills: [domain, 'decision making']
        },
        {
            questionId: `q-default-6`,
            text: `What makes you passionate about ${domain}?`,
            type: 'behavioral',
            difficulty: difficultyLevel,
            skills: [domain, 'motivation']
        },
        {
            questionId: `q-default-7`,
            text: `How would you handle a disagreement with a team member on a ${domain} approach?`,
            type: 'scenario',
            difficulty: difficultyLevel,
            skills: [domain, 'conflict resolution', 'teamwork']
        }
    ];

    // Shuffle and return the requested number of questions
    return shuffleArray(defaultQuestions).slice(0, count);
};

// Helper function to shuffle array
const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
};
