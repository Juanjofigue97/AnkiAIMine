import express from 'express';
import ankiService from '../services/ankiService.js';

const router = express.Router();

/**
 * Check AnkiConnect connection
 */
router.get('/check', async (req, res) => {
    try {
        const result = await ankiService.checkConnection();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * Get all deck names
 */
router.get('/decks', async (req, res) => {
    try {
        const decks = await ankiService.getDeckNames();
        res.json({ decks });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * Get all model names
 */
router.get('/models', async (req, res) => {
    try {
        const models = await ankiService.getModelNames();
        res.json({ models });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * Get fields for a specific model
 */
router.get('/models/:modelName/fields', async (req, res) => {
    try {
        const { modelName } = req.params;
        const fields = await ankiService.getModelFieldNames(modelName);
        res.json({ fields });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * Create a vocabulary card
 */
router.post('/vocabulary-card', async (req, res) => {
    try {
        const { word, translation, context, example, audioFilename, audioData, deckName } = req.body;

        const noteId = await ankiService.createVocabularyCard({
            word,
            translation,
            context,
            example,
            audioFilename,
            audioData,
            deckName
        });

        res.json({ success: true, noteId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * Create a speaking practice card
 */
router.post('/speaking-card', async (req, res) => {
    try {
        const {
            original,
            corrected,
            explanation,
            originalAudioFilename,
            correctedAudioFilename,
            originalAudioData,
            correctedAudioData,
            deckName
        } = req.body;

        const noteId = await ankiService.createSpeakingCard({
            original,
            corrected,
            explanation,
            originalAudioFilename,
            correctedAudioFilename,
            originalAudioData,
            correctedAudioData,
            deckName
        });

        res.json({ success: true, noteId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
