import axios from 'axios';

const ANKI_CONNECT_URL = process.env.ANKI_CONNECT_URL || 'http://localhost:8765';

/**
 * Send a request to AnkiConnect
 */
async function invoke(action, params = {}) {
    try {
        const response = await axios.post(ANKI_CONNECT_URL, {
            action,
            version: 6,
            params
        });

        if (response.data.error) {
            throw new Error(response.data.error);
        }

        return response.data.result;
    } catch (error) {
        if (error.code === 'ECONNREFUSED') {
            throw new Error('Cannot connect to Anki. Please ensure Anki is running with AnkiConnect installed.');
        }
        throw error;
    }
}

/**
 * Check if AnkiConnect is available
 */
export async function checkConnection() {
    try {
        await invoke('version');
        return { connected: true };
    } catch (error) {
        return { connected: false, error: error.message };
    }
}

/**
 * Get all deck names
 */
export async function getDeckNames() {
    return await invoke('deckNames');
}

/**
 * Create a deck if it doesn't exist
 */
export async function createDeck(deckName) {
    return await invoke('createDeck', { deck: deckName });
}

/**
 * Add a note to Anki
 */
export async function addNote(note) {
    return await invoke('addNote', { note });
}

/**
 * Store media file (audio) in Anki
 */
export async function storeMediaFile(filename, data) {
    return await invoke('storeMediaFile', {
        filename,
        data
    });
}

/**
 * Get available model names
 */
export async function getModelNames() {
    return await invoke('modelNames');
}

/**
 * Get the correct Basic model name (supports English and Spanish Anki)
 */
async function getBasicModelName() {
    const models = await getModelNames();

    // Try to find Basic or Básico model
    if (models.includes('Basic')) {
        return 'Basic';
    } else if (models.includes('Básico')) {
        return 'Básico';
    } else if (models.includes('Basic (and reversed card)')) {
        return 'Basic (and reversed card)';
    } else if (models.includes('Básico (y tarjeta inversa)')) {
        return 'Básico (y tarjeta inversa)';
    }

    // If no basic model found, return the first available model
    if (models.length > 0) {
        console.warn(`No Basic model found. Using: ${models[0]}`);
        return models[0];
    }

    throw new Error('No note models available in Anki');
}

/**
 * Create an English vocabulary card with audio
 */
export async function createVocabularyCard({
    word,
    translation,
    context,
    example,
    audioFilename,
    audioData,
    deckName = 'English::Vocabulary'
}) {
    // Ensure deck exists
    await createDeck(deckName);

    // Store audio if provided
    if (audioData) {
        await storeMediaFile(audioFilename, audioData);
    }

    // Get the correct model name
    const modelName = await getBasicModelName();

    // Create note
    const note = {
        deckName,
        modelName,
        fields: {
            Front: `${word}${audioFilename ? `<br>[sound:${audioFilename}]` : ''}`,
            Back: `<b>Translation:</b> ${translation}<br><br><b>Context:</b> ${context}<br><br><b>Example:</b> ${example}`
        },
        tags: ['vocab', 'generated'],
        options: {
            allowDuplicate: false
        }
    };

    return await addNote(note);
}

/**
 * Create a speaking practice card with error correction
 */
export async function createSpeakingCard({
    original,
    corrected,
    explanation,
    originalAudioFilename,
    correctedAudioFilename,
    originalAudioData,
    correctedAudioData,
    deckName = 'English::Speaking'
}) {
    await createDeck(deckName);

    // Store audio files
    if (originalAudioData) {
        await storeMediaFile(originalAudioFilename, originalAudioData);
    }
    if (correctedAudioData) {
        await storeMediaFile(correctedAudioFilename, correctedAudioData);
    }

    // Get the correct model name
    const modelName = await getBasicModelName();

    const note = {
        deckName,
        modelName,
        fields: {
            Front: `<b>Your attempt:</b><br>${original}${originalAudioFilename ? `<br>[sound:${originalAudioFilename}]` : ''}`,
            Back: `<b>Corrected:</b><br>${corrected}${correctedAudioFilename ? `<br>[sound:${correctedAudioFilename}]` : ''}<br><br><b>Explanation:</b><br>${explanation}`
        },
        tags: ['speaking', 'correction'],
        options: {
            allowDuplicate: true
        }
    };

    return await addNote(note);
}

export default {
    checkConnection,
    getDeckNames,
    getModelNames,
    createDeck,
    addNote,
    storeMediaFile,
    createVocabularyCard,
    createSpeakingCard
};
