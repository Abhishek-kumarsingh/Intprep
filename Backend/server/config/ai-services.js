module.exports = {
    // OpenAI API configuration
    openai: {
        apiKey: process.env.OPENAI_API_KEY,
        organization: process.env.OPENAI_ORG_ID,
        modelName: process.env.OPENAI_MODEL || 'gpt-4',
        whisperModel: process.env.WHISPER_MODEL || 'whisper-1'
    },

    // ElevenLabs text-to-speech configuration
    elevenLabs: {
        apiKey: process.env.ELEVENLABS_API_KEY,
        defaultVoiceId: process.env.ELEVENLABS_DEFAULT_VOICE || 'Adam'
    },

    // Google Cloud API configuration (alternative for speech services)
    googleCloud: {
        projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
        apiKey: process.env.GOOGLE_CLOUD_API_KEY,
        keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
    },

    // Vector database configuration (for embeddings and semantic search)
    vectorDatabase: {
        type: process.env.VECTOR_DB_TYPE || 'pinecone', // or 'milvus', 'qdrant', etc.
        apiKey: process.env.VECTOR_DB_API_KEY,
        environment: process.env.VECTOR_DB_ENVIRONMENT,
        indexName: process.env.VECTOR_DB_INDEX || 'interview-vectors'
    },

    // Rate limiting to prevent excessive API usage
    rateLimits: {
        openaiRequestsPerMinute: process.env.OPENAI_RATE_LIMIT || 60,
        elevenLabsRequestsPerMinute: process.env.ELEVENLABS_RATE_LIMIT || 30
    }
};
