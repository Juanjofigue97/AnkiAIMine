import openaiProvider from './ai/openaiProvider.js';

// Configuración de proveedores disponibles
const PROVIDERS = {
    'openai': openaiProvider,
    // Aquí podrás agregar futuros proveedores:
    // 'deepseek': deepseekProvider,
    // 'anthropic': anthropicProvider
};

// Configuración por defecto
const DEFAULT_PROVIDER = 'openai';

// Obtener proveedor activo desde variable de entorno
const activeProviderName = process.env.AI_PROVIDER || DEFAULT_PROVIDER;

// Seleccionar el proveedor
const provider = PROVIDERS[activeProviderName];

if (!provider) {
    console.error(`❌ [AI Service] Proveedor '${activeProviderName}' no encontrado. Usando '${DEFAULT_PROVIDER}'`);
}

const activeProvider = provider || PROVIDERS[DEFAULT_PROVIDER];
console.log(`🤖 [AI Service] Inicializado con proveedor: ${activeProviderName}`);

/**
 * AI Service Facade
 * Actúa como una interfaz única para el resto de la aplicación,
 * delegando la implementación al proveedor configurado.
 */
export default {
    /**
     * Analiza texto para extraer vocabulario
     */
    analyzeText: async (text, selectedWord) => {
        return activeProvider.analyzeText(text, selectedWord);
    },

    /**
     * Transcribe audio a texto
     */
    transcribeAudio: async (audioPath) => {
        return activeProvider.transcribeAudio(audioPath);
    },

    /**
     * Analiza pronunciación y gramática
     */
    analyzeSpeaking: async (transcribedText) => {
        return activeProvider.analyzeSpeaking(transcribedText);
    },

    /**
     * Genera audio desde texto (TTS)
     */
    generateSpeech: async (text, outputPath) => {
        return activeProvider.generateSpeech(text, outputPath);
    },

    /**
     * Maneja conversaciones de chat
     */
    chatConversation: async (messages) => {
        return activeProvider.chatConversation(messages);
    }
};
