import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Anki API
export const ankiAPI = {
    checkConnection: async () => {
        const response = await api.get('/api/anki/check');
        return response.data;
    },

    getDecks: async () => {
        const response = await api.get('/api/anki/decks');
        return response.data;
    },

    getModels: async () => {
        const response = await api.get('/api/anki/models');
        return response.data;
    },

    getModelFields: async (modelName) => {
        const response = await api.get(`/api/anki/models/${encodeURIComponent(modelName)}/fields`);
        return response.data;
    },

    createVocabularyCard: async (data) => {
        const response = await api.post('/api/anki/vocabulary-card', data);
        return response.data;
    },

    createSpeakingCard: async (data) => {
        const response = await api.post('/api/anki/speaking-card', data);
        return response.data;
    },
};

// Analyze API
export const analyzeAPI = {
    analyzeText: async (text, selectedWord) => {
        const response = await api.post('/api/analyze/text', { text, selectedWord });
        return response.data;
    },

    analyzeSpeech: async (audioFile) => {
        const formData = new FormData();
        formData.append('audio', audioFile);

        const response = await api.post('/api/analyze/speech', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    speechToCard: async (data) => {
        const response = await api.post('/api/analyze/speech-to-card', data);
        return response.data;
    },
};

// Conversation API
export const conversationAPI = {
    chat: async (message, sessionId = 'default') => {
        const response = await api.post('/api/conversation/chat', { message, sessionId });
        return response.data;
    },

    voiceChat: async (audioFile, sessionId = 'default') => {
        const formData = new FormData();
        formData.append('audio', audioFile);
        formData.append('sessionId', sessionId);

        const response = await api.post('/api/conversation/voice-chat', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    clearHistory: async (sessionId = 'default') => {
        const response = await api.post('/api/conversation/clear', { sessionId });
        return response.data;
    },
};

export default api;
