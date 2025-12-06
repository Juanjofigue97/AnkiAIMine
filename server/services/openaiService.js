import '../config/env.js';
import OpenAI from 'openai';
import fs from 'fs';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

/**
 * Analyze text and extract vocabulary information
 */
export async function analyzeText(text, selectedWord) {
    try {
        const prompt = `Analyze the following text and provide information about the word/phrase "${selectedWord}":

Text: "${text}"
Word/Phrase: "${selectedWord}"

Please provide:
1. Translation to Spanish
2. Context explanation (how it's used in this text)
3. A clear example sentence using this word/phrase

Format your response as JSON with keys: translation, context, example`;

        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: 'You are an English language teacher helping Spanish speakers learn vocabulary. Always respond in JSON format.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            response_format: { type: 'json_object' }
        });

        return JSON.parse(response.choices[0].message.content);
    } catch (error) {
        console.error('Error analyzing text:', error);
        throw error;
    }
}

/**
 * Transcribe audio to text using Whisper
 */
export async function transcribeAudio(audioPath) {
    try {
        const transcription = await openai.audio.transcriptions.create({
            file: fs.createReadStream(audioPath),
            model: 'whisper-1',
            language: 'en'
        });

        return transcription.text;
    } catch (error) {
        console.error('Error transcribing audio:', error);
        throw error;
    }
}

/**
 * Analyze speaking and provide corrections
 */
export async function analyzeSpeaking(transcribedText) {
    try {
        const prompt = `Analyze the following English text for grammar and pronunciation issues:

Text: "${transcribedText}"

Please provide:
1. The corrected version of the text
2. A detailed explanation of the errors found (grammar, word choice, etc.)
3. Pronunciation tips if applicable

Format your response as JSON with keys: corrected, explanation, tips`;

        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: 'You are an English language teacher helping students improve their speaking. Analyze for grammar, vocabulary, and natural phrasing. Always respond in JSON format.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            response_format: { type: 'json_object' }
        });

        return JSON.parse(response.choices[0].message.content);
    } catch (error) {
        console.error('Error analyzing speaking:', error);
        throw error;
    }
}

/**
 * Generate speech from text using TTS
 */
export async function generateSpeech(text, outputPath) {
    try {
        const mp3 = await openai.audio.speech.create({
            model: 'tts-1',
            voice: 'alloy',
            input: text
        });

        const buffer = Buffer.from(await mp3.arrayBuffer());
        fs.writeFileSync(outputPath, buffer);

        return outputPath;
    } catch (error) {
        console.error('Error generating speech:', error);
        throw error;
    }
}

/**
 * Chat conversation handler
 */
export async function chatConversation(messages) {
    try {
        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: 'You are a friendly English teacher having a conversation with a Spanish-speaking student. Help them practice English, correct their mistakes gently, and engage in natural conversation. Keep responses concise and conversational.'
                },
                ...messages
            ]
        });

        return response.choices[0].message.content;
    } catch (error) {
        console.error('Error in chat conversation:', error);
        throw error;
    }
}

export default {
    analyzeText,
    transcribeAudio,
    analyzeSpeaking,
    generateSpeech,
    chatConversation
};
