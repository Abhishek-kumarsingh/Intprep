const Resume = require('../models/Resume');
const { Configuration, OpenAIApi } = require('openai');
const aiConfig = require('../config/ai-services');
const { Storage } = require('@google-cloud/storage');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { createWorker } = require('tesseract.js');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');
const logger = require('../utils/logger');

// Initialize OpenAI API
const configuration = new Configuration({
    apiKey: aiConfig.openai.apiKey,
    organization: aiConfig.openai.organization
});
const openai = new OpenAIApi(configuration);

// Initialize Google Cloud Storage
const storage = new Storage({
    keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
});
const bucketName = process.env.GCS_BUCKET_NAME || 'interview-platform-resumes';
const bucket = storage.bucket(bucketName);

// Parse resume file
exports.parseResumeFile = async (resumeId, fileUrl, fileType) => {
    try {
        // Get resume document
        const resume = await Resume.findById(resumeId);

        if (!resume) {
            throw new Error(`Resume ${resumeId} not found`);
        }

        // Update parsing status
        resume.parsingStatus = 'processing';
        await resume.save();

        try {
            // Download file
            const response = await axios.get(fileUrl, {
                responseType: 'arraybuffer'
            });

            // Create temp file
            const tempFilePath = path.join(os.tmpdir(), `resume-${resumeId}${getFileExtension(fileType)}`);
            fs.writeFileSync(tempFilePath, response.data);

            // Extract text from file
            let parsedText = '';

            if (fileType === 'pdf') {
                // Parse PDF
                const pdfData = await pdf(fs.readFileSync(tempFilePath));
                parsedText = pdfData.text;

                // If PDF text extraction is too low quality, try OCR
                if (parsedText.length < 100) {
                    const worker = await createWorker();
                    await worker.load();
                    await worker.loadLanguage('eng');
                    await worker.initialize('eng');
                    const { data } = await worker.recognize(tempFilePath);
                    parsedText = data.text;
                    await worker.terminate();
                }
            } else if (fileType === 'docx') {
                // Parse DOCX
                const result = await mammoth.extractRawText({ path: tempFilePath });
                parsedText = result.value;
            } else if (fileType === 'doc') {
                // For DOC files, convert to DOCX first or use a service like Tika
                // This is a placeholder - you'll need a specific solution for DOC files
                throw new Error('DOC file parsing not implemented');
            } else if (fileType === 'txt') {
                // Parse TXT
                parsedText = fs.readFileSync(tempFilePath, 'utf8');
            }

            // Clean up temp file
            fs.unlinkSync(tempFilePath);

            // Parse text with AI
            const parsedData = await parseResumeText(parsedText);

            // Extract keywords from parsed data
            const keywords = extractKeywords(parsedData);

            // Generate embedding for semantic search
            const embedding = await generateEmbedding(parsedText);

            // Save parsed data to resume document
            resume.parsedText = parsedText;
            resume.parsedData = parsedData;
            resume.keywords = keywords;
            resume.embedding = embedding;
            resume.parsingStatus = 'completed';
            resume.lastParsedAt = Date.now();

            await resume.save();

            logger.info(`Successfully parsed resume ${resumeId}`);
            return parsedData;
        } catch (error) {
            logger.error(`Error parsing resume ${resumeId}:`, error);

            // Update resume with error status
            resume.parsingStatus = 'failed';
            resume.parsingError = error.message;
            await resume.save();

            throw error;
        }
    } catch (error) {
        logger.error(`Error in parseResumeFile:`, error);
        throw error;
    }
};

// Parse resume text using AI
const parseResumeText = async (text) => {
    try {
        const prompt = `Parse the following resume and extract structured information. 
    Return a JSON object with the following structure:
    {
      "contactInfo": {
        "name": "Full Name",
        "email": "email address",
        "phone": "phone number",
        "location": "city, state/country",
        "linkedin": "LinkedIn profile URL if present",
        "website": "personal website if present"
      },
      "education": [
        {
          "institution": "university/college name",
          "degree": "degree type",
          "field": "field of study",
          "startDate": "start date in YYYY-MM format",
          "endDate": "end date in YYYY-MM format or 'Present'",
          "gpa": "GPA if present",
          "highlights": ["achievement or highlight 1", "achievement or highlight 2"]
        }
      ],
      "workExperience": [
        {
          "company": "company name",
          "position": "job title",
          "startDate": "start date in YYYY-MM format",
          "endDate": "end date in YYYY-MM format or 'Present'",
          "description": "brief description of role",
          "location": "job location if present",
          "highlights": ["responsibility or achievement 1", "responsibility or achievement 2"]
        }
      ],
      "skills": [
        {
          "name": "skill name",
          "level": "beginner/intermediate/advanced/expert if can be determined",
          "category": "technical/soft/language/tool/etc."
        }
      ],
      "projects": [
        {
          "name": "project name",
          "description": "brief description",
          "technologies": ["tech 1", "tech 2"],
          "url": "project URL if present",
          "startDate": "start date if present",
          "endDate": "end date if present or 'Ongoing'",
          "highlights": ["feature or achievement 1", "feature or achievement 2"]
        }
      ],
      "certifications": [
        {
          "name": "certification name",
          "issuer": "issuing organization",
          "dateObtained": "date in YYYY-MM format",
          "expiryDate": "expiry date if applicable",
          "id": "certification ID if present"
        }
      ],
      "languages": [
        {
          "name": "language name",
          "proficiency": "beginner/intermediate/advanced/native/fluent"
        }
      ]
    }
    
    Resume text:
    ${text}`;

        // Use OpenAI to parse resume
        const response = await openai.createChatCompletion({
            model: aiConfig.openai.modelName,
            messages: [{
                role: 'system',
                content: 'You are a resume parsing expert. Extract structured information from resumes accurately.'
            }, {
                role: 'user',
                content: prompt
            }],
            temperature: 0.3,
            max_tokens: 3000
        });

        const content = response.data.choices[0].message.content;

        // Extract JSON
        const jsonMatch = content.match(/{[\s\S]*}/);
        if (!jsonMatch) {
            throw new Error('Failed to parse resume from AI response');
        }

        // Parse and return structured data
        return JSON.parse(jsonMatch[0]);
    } catch (error) {
        logger.error('Error parsing resume text with AI:', error);

        // Return empty structure as fallback
        return {
            contactInfo: {},
            education: [],
            workExperience: [],
            skills: [],
            projects: [],
            certifications: [],
            languages: []
        };
    }
};

// Extract keywords from parsed resume data
const extractKeywords = (parsedData) => {
    const keywords = new Set();

    // Add skills
    if (parsedData.skills && parsedData.skills.length > 0) {
        parsedData.skills.forEach(skill => {
            keywords.add(skill.name.toLowerCase());

            // Add individual words from multi-word skills
            if (skill.name.includes(' ')) {
                const words = skill.name.split(' ');
                words.forEach(word => {
                    if (word.length > 2) { // Skip very short words
                        keywords.add(word.toLowerCase());
                    }
                });
            }
        });
    }

    // Add job titles
    if (parsedData.workExperience && parsedData.workExperience.length > 0) {
        parsedData.workExperience.forEach(job => {
            keywords.add(job.position.toLowerCase());

            // Add company names
            keywords.add(job.company.toLowerCase());
        });
    }

    // Add education fields
    if (parsedData.education && parsedData.education.length > 0) {
        parsedData.education.forEach(edu => {
            if (edu.field) {
                keywords.add(edu.field.toLowerCase());
            }
            if (edu.degree) {
                keywords.add(edu.degree.toLowerCase());
            }
        });
    }

    // Add languages
    if (parsedData.languages && parsedData.languages.length > 0) {
        parsedData.languages.forEach(lang => {
            keywords.add(lang.name.toLowerCase());
        });
    }

    return Array.from(keywords);
};

// Generate embedding for semantic search
const generateEmbedding = async (text) => {
    try {
        // Truncate text if needed
        const truncatedText = text.slice(0, 8000); // OpenAI embedding models have token limits

        const response = await openai.createEmbedding({
            model: 'text-embedding-ada-002',
            input: truncatedText
        });

        return response.data.data[0].embedding;
    } catch (error) {
        logger.error('Error generating embedding:', error);
        return null; // Return null if embedding fails
    }
};

// Get job recommendations based on resume
exports.getJobRecommendations = async (resume) => {
    try {
        // Extract key information from resume
        const skills = resume.parsedData.skills.map(s => s.name).join(', ');
        const experience = resume.parsedData.workExperience.map(w => `${w.position} at ${w.company}`).join(', ');
        const education = resume.parsedData.education.map(e => `${e.degree} in ${e.field} from ${e.institution}`).join(', ');

        const prompt = `Based on the following resume information, suggest 5 suitable job roles and industries that match the candidate's profile:

    Skills: ${skills}
    Work Experience: ${experience}
    Education: ${education}
    
    For each recommendation, provide:
    1. Job title
    2. Industry
    3. Why it's a good match
    4. Required skills they already have
    5. Skills they might need to develop
    
    Format your response as a JSON array:
    [
      {
        "jobTitle": "title",
        "industry": "industry",
        "matchReason": "reason for recommendation",
        "matchingSkills": ["skill1", "skill2"],
        "skillsToAcquire": ["skill1", "skill2"]
      }
    ]`;

        // Generate recommendations using GPT
        const response = await openai.createChatCompletion({
            model: aiConfig.openai.modelName,
            messages: [{
                role: 'system',
                content: 'You are a career counselor providing job recommendations based on resume data.'
            }, {
                role: 'user',
                content: prompt
            }],
            temperature: 0.7,
            max_tokens: 2000
        });

        const content = response.data.choices[0].message.content;

        // Extract JSON
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        if (!jsonMatch) {
            throw new Error('Failed to parse job recommendations');
        }

        // Parse recommendations
        return JSON.parse(jsonMatch[0]);
    } catch (error) {
        logger.error('Error getting job recommendations:', error);
        return [];
    }
};

// Get skill gap analysis
exports.getSkillGapAnalysis = async (resume, jobRole, jobDescription) => {
    try {
        // Extract skills from resume
        const candidateSkills = resume.parsedData.skills.map(s => s.name);

        let prompt = `Perform a skill gap analysis for a candidate applying for a ${jobRole} position.

    Candidate's current skills: ${candidateSkills.join(', ')}
    
    ${jobDescription ? `Job description: ${jobDescription}` : ''}
    
    Provide:
    1. Essential skills for the ${jobRole} role
    2. Skills the candidate already has that match the requirements
    3. Skills the candidate needs to develop
    4. Recommended learning resources for each missing skill
    
    Format your response as a JSON object:
    {
      "jobRole": "${jobRole}",
      "essentialSkills": ["skill1", "skill2"],
      "matchingSkills": ["skill1", "skill2"],
      "missingSkills": [
        {
          "skill": "skill name",
          "importance": "high/medium/low",
          "learningResources": [
            {
              "title": "resource title",
              "type": "course/book/tutorial/certification",
              "url": "link if available",
              "description": "brief description"
            }
          ]
        }
      ],
      "overallAssessment": "brief assessment of candidature"
    }`;

        // Generate analysis using GPT
        const response = await openai.createChatCompletion({
            model: aiConfig.openai.modelName,
            messages: [{
                role: 'system',
                content: 'You are a career advisor performing skill gap analysis for job seekers.'
            }, {
                role: 'user',
                content: prompt
            }],
            temperature: 0.5,
            max_tokens: 2000
        });

        const content = response.data.choices[0].message.content;

        // Extract JSON
        const jsonMatch = content.match(/{[\s\S]*}/);
        if (!jsonMatch) {
            throw new Error('Failed to parse skill gap analysis');
        }

        // Parse analysis
        return JSON.parse(jsonMatch[0]);
    } catch (error) {
        logger.error('Error getting skill gap analysis:', error);
        return {
            jobRole: jobRole,
            essentialSkills: [],
            matchingSkills: [],
            missingSkills: [],
            overallAssessment: "Could not perform analysis due to an error."
        };
    }
};

// Helper function to get file extension
const getFileExtension = (fileType) => {
    switch (fileType) {
        case 'pdf': return '.pdf';
        case 'docx': return '.docx';
        case 'doc': return '.doc';
        case 'txt': return '.txt';
        default: return '.pdf';
    }
};
