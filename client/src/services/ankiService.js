import { ankiAPI } from './api';

const ankiService = {
    checkConnection: async () => {
        try {
            return await ankiAPI.checkConnection();
        } catch (error) {
            console.error('Error checking Anki connection:', error);
            return { connected: false, error: error.message };
        }
    },

    getDeckNames: async () => {
        try {
            const response = await ankiAPI.getDecks();
            return response.decks || [];
        } catch (error) {
            console.error('Error getting decks:', error);
            throw error;
        }
    },

    getModelNames: async () => {
        try {
            const response = await ankiAPI.getModels();
            return response.models || [];
        } catch (error) {
            console.error('Error getting models:', error);
            throw error;
        }
    },

    getModelFieldNames: async (modelName) => {
        try {
            const response = await ankiAPI.getModelFields(modelName);
            return response.fields || [];
        } catch (error) {
            console.error('Error getting model fields:', error);
            throw error;
        }
    }
};

export default ankiService;
