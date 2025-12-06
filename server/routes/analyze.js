import express from 'express';
import { upload } from '../config/multer.js';
import openaiService from '../services/openaiService.js';
import ankiService from '../services/ankiService.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

/**
 * Analyze text and create vocabulary card
 */
router.post('/text', async (req, res) => {
    try {
        console.log('📝 [DEBUG] Iniciando análisis de texto...');
        const { text, selectedWord } = req.body;
        console.log('📝 [DEBUG] Texto recibido:', text?.substring(0, 50) + '...');
        console.log('📝 [DEBUG] Palabra seleccionada:', selectedWord);

        if (!text || !selectedWord) {
            console.log('❌ [DEBUG] Faltan datos requeridos');
            return res.status(400).json({ error: 'Text and selectedWord are required' });
        }

        // Analyze text
        console.log('🤖 [DEBUG] Llamando a OpenAI para analizar texto...');
        const analysis = await openaiService.analyzeText(text, selectedWord);
        console.log('✅ [DEBUG] Análisis completado:', analysis);

        // Generate audio for the word
        const audioFilename = `${selectedWord.replace(/\s+/g, '_')}_${Date.now()}.mp3`;
        const audioPath = path.join(__dirname, '..', 'uploads', audioFilename);
        console.log('🎵 [DEBUG] Generando audio en:', audioPath);
        await openaiService.generateSpeech(selectedWord, audioPath);
        console.log('✅ [DEBUG] Audio generado correctamente');

        // Read audio file and convert to base64
        console.log('📦 [DEBUG] Leyendo archivo de audio...');
        const audioBuffer = fs.readFileSync(audioPath);
        const audioData = audioBuffer.toString('base64');
        console.log('✅ [DEBUG] Audio convertido a base64, tamaño:', audioData.length);

        // Create Anki card
        console.log('🃏 [DEBUG] Creando tarjeta en Anki...');
        const noteId = await ankiService.createVocabularyCard({
            word: selectedWord,
            translation: analysis.translation,
            context: analysis.context,
            example: analysis.example,
            audioFilename,
            audioData
        });
        console.log('✅ [DEBUG] Tarjeta creada en Anki con ID:', noteId);

        res.json({
            success: true,
            noteId,
            analysis,
            audioUrl: `/uploads/${audioFilename}`
        });
        console.log('✅ [DEBUG] Respuesta enviada al cliente');
    } catch (error) {
        console.error('❌ [ERROR] Error en /analyze/text:', error);
        console.error('❌ [ERROR] Stack trace:', error.stack);
        res.status(500).json({ error: error.message });
    }
});

/**
 * Analyze speech recording
 */
router.post('/speech', upload.single('audio'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Audio file is required' });
        }

        const audioPath = req.file.path;

        // Transcribe audio
        const transcription = await openaiService.transcribeAudio(audioPath);

        // Analyze speaking
        const analysis = await openaiService.analyzeSpeaking(transcription);

        // Generate corrected audio
        const correctedAudioFilename = `corrected_${Date.now()}.mp3`;
        const correctedAudioPath = path.join(__dirname, '..', 'uploads', correctedAudioFilename);
        await openaiService.generateSpeech(analysis.corrected, correctedAudioPath);

        res.json({
            success: true,
            transcription,
            analysis,
            originalAudioUrl: `/uploads/${req.file.filename}`,
            correctedAudioUrl: `/uploads/${correctedAudioFilename}`,
            originalAudioFilename: req.file.filename,
            correctedAudioFilename
        });
    } catch (error) {
        console.error('Error in /analyze/speech:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * Create Anki card from speech analysis
 */
router.post('/speech-to-card', async (req, res) => {
    try {
        const {
            original,
            corrected,
            explanation,
            originalAudioFilename,
            correctedAudioFilename,
            deckName // Recibimos el deckName desde el cliente
        } = req.body;

        // Read audio files and convert to base64
        const originalAudioPath = path.join(__dirname, '..', 'uploads', originalAudioFilename);
        const correctedAudioPath = path.join(__dirname, '..', 'uploads', correctedAudioFilename);

        const originalAudioData = fs.readFileSync(originalAudioPath).toString('base64');
        const correctedAudioData = fs.readFileSync(correctedAudioPath).toString('base64');

        // Create Anki card
        const noteId = await ankiService.createSpeakingCard({
            original,
            corrected,
            explanation,
            originalAudioFilename,
            correctedAudioFilename,
            originalAudioData,
            correctedAudioData,
            deckName // Pasamos el deckName al servicio
        });

        res.json({ success: true, noteId });
    } catch (error) {
        console.error('Error in /analyze/speech-to-card:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
