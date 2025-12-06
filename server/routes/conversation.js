import express from 'express';
import { upload } from '../config/multer.js';
import openaiService from '../services/openaiService.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Store conversation history in memory (in production, use a proper database)
const conversationHistory = new Map();

/**
 * Text-based chat
 */
router.post('/chat', async (req, res) => {
    try {
        const { message, sessionId = 'default' } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        // Get or create conversation history
        if (!conversationHistory.has(sessionId)) {
            conversationHistory.set(sessionId, []);
        }

        const history = conversationHistory.get(sessionId);

        // Add user message
        history.push({ role: 'user', content: message });

        // Get AI response
        const response = await openaiService.chatConversation(history);

        // Add assistant response
        history.push({ role: 'assistant', content: response });

        // Keep only last 20 messages to avoid token limits
        if (history.length > 20) {
            conversationHistory.set(sessionId, history.slice(-20));
        }

        res.json({
            success: true,
            response,
            sessionId
        });
    } catch (error) {
        console.error('Error in /conversation/chat:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * Voice-based chat
 */
router.post('/voice-chat', upload.single('audio'), async (req, res) => {
    try {
        const { sessionId = 'default' } = req.body;

        if (!req.file) {
            return res.status(400).json({ error: 'Audio file is required' });
        }

        const audioPath = req.file.path;

        // Transcribe user's audio
        const userMessage = await openaiService.transcribeAudio(audioPath);

        // Get or create conversation history
        if (!conversationHistory.has(sessionId)) {
            conversationHistory.set(sessionId, []);
        }

        const history = conversationHistory.get(sessionId);

        // Add user message
        history.push({ role: 'user', content: userMessage });

        // Get AI response
        const aiResponse = await openaiService.chatConversation(history);

        // Add assistant response
        history.push({ role: 'assistant', content: aiResponse });

        // Generate audio response
        const responseAudioFilename = `response_${Date.now()}.mp3`;
        const responseAudioPath = path.join(__dirname, '..', 'uploads', responseAudioFilename);
        await openaiService.generateSpeech(aiResponse, responseAudioPath);

        // Analyze user's message for errors
        const analysis = await openaiService.analyzeSpeaking(userMessage);

        // Keep history manageable
        if (history.length > 20) {
            conversationHistory.set(sessionId, history.slice(-20));
        }

        res.json({
            success: true,
            userMessage,
            aiResponse,
            analysis,
            responseAudioUrl: `/uploads/${responseAudioFilename}`,
            sessionId
        });
    } catch (error) {
        console.error('Error in /conversation/voice-chat:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * Clear conversation history
 */
router.post('/clear', async (req, res) => {
    try {
        const { sessionId = 'default' } = req.body;
        conversationHistory.delete(sessionId);
        res.json({ success: true, message: 'Conversation history cleared' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
