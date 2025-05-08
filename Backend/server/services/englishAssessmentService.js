const { Configuration, OpenAIApi } = require('openai');
const aiConfig = require('../config/ai-services');
const logger = require('../utils/logger');

// Initialize OpenAI API
const configuration = new Configuration({
    apiKey: aiConfig.openai.apiKey,
    organization: aiConfig.openai.organization
});
const openai = new OpenAIApi(configuration);

// Assess English proficiency from text
exports.assessEnglishProficiency = async (text) => {
    try {
        // Ensure text doesn't exceed token limits
        const truncatedText = text.length > 4000 ? text.substring(0, 4000) + '...' : text;

        const prompt = `Analyze the following text for English language proficiency. 
    Assess the grammar, vocabulary, coherence, and overall fluency.
    
    Text for assessment:
    "${truncatedText}"
    
    Provide:
    1. Overall proficiency score (1-10)
    2. Grammar assessment score (1-10)
    3. Vocabulary assessment score (1-10)
    4. Fluency assessment score (1-10)
    5. Pronunciation assessment score (1-10, based on word choice and phrasing)
    6. Key strengths in language use
    7. Areas for improvement
    8. General comments on proficiency level
    
    Format your response as a JSON object:
    {
      "score": number,
      "grammar": number,
      "vocabulary": number,
      "fluency": number,
      "pronunciation": number,
      "strengths": ["strength 1", "strength 2"],
      "areaToImprove": ["area 1", "area 2"],
      "comments": "overall assessment comments"
    }`;

        // Generate assessment using GPT
        const response = await openai.createChatCompletion({
            model: aiConfig.openai.modelName,
            messages: [{
                role: 'system',
                content: 'You are an English language assessment expert evaluating language proficiency.'
            }, {
                role: 'user',
                content: prompt
            }],
            temperature: 0.3,
            max_tokens: 1000
        });

        const content = response.data.choices[0].message.content;

        // Extract JSON
        const jsonMatch = content.match(/{[\s\S]*}/);
        if (!jsonMatch) {
            throw new Error('Failed to parse English assessment');
        }

        // Parse assessment
        return JSON.parse(jsonMatch[0]);
    } catch (error) {
        logger.error('Error assessing English proficiency:', error);

        // Return default assessment as fallback
        return {
            score: 5,
            grammar: 5,
            vocabulary: 5,
            fluency: 5,
            pronunciation: 5,
            strengths: ['Assessment unavailable'],
            areaToImprove: 