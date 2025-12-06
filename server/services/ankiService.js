import axios from 'axios';

const ANKI_CONNECT_URL = process.env.ANKI_CONNECT_URL || 'http://localhost:8765';

/**
 * Send a request to AnkiConnect with retry logic
 */
async function invoke(action, params = {}, retries = 2) {
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            console.log(`🔌 [ankiService] Enviando acción: ${action} (intento ${attempt + 1}/${retries + 1})`);

            const response = await axios.post(ANKI_CONNECT_URL, {
                action,
                version: 6,
                params
            }, {
                timeout: 10000, // 10 segundos timeout (más tiempo para audio)
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (response.data.error) {
                console.error(`❌ [ankiService] Error de AnkiConnect: ${response.data.error}`);
                throw new Error(`AnkiConnect error: ${response.data.error}`);
            }

            console.log(`✅ [ankiService] Acción ${action} completada exitosamente`);
            return response.data.result;

        } catch (error) {
            const isLastAttempt = attempt === retries;

            // Errores de conexión
            if (error.code === 'ECONNREFUSED') {
                console.error(`❌ [ankiService] No se puede conectar a Anki (puerto 8765)`);
                throw new Error('❌ No se puede conectar a Anki.\n\n' +
                    '✅ Soluciones:\n' +
                    '1. Abre Anki Desktop\n' +
                    '2. Verifica que AnkiConnect esté instalado (código: 2055492159)\n' +
                    '3. Reinicia Anki completamente\n' +
                    '4. Verifica que el puerto 8765 no esté bloqueado');
            }

            // Error de reset de conexión
            if (error.code === 'ECONNRESET') {
                console.error(`❌ [ankiService] Conexión cerrada por Anki (ECONNRESET)`);

                if (!isLastAttempt) {
                    console.log(`🔄 [ankiService] Reintentando en 1 segundo...`);
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    continue; // Reintentar
                }

                throw new Error('❌ Anki cerró la conexión inesperadamente.\n\n' +
                    '✅ Soluciones:\n' +
                    '1. Cierra y vuelve a abrir Anki\n' +
                    '2. Verifica la configuración de CORS en AnkiConnect\n' +
                    '3. Asegúrate de que no haya firewall bloqueando el puerto 8765\n' +
                    '4. Intenta desinstalar y reinstalar AnkiConnect');
            }

            // Timeout
            if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
                console.error(`❌ [ankiService] Timeout al conectar con Anki`);

                if (!isLastAttempt) {
                    console.log(`🔄 [ankiService] Reintentando...`);
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    continue;
                }

                throw new Error('❌ Timeout al conectar con Anki.\n\n' +
                    'Anki está muy lento o no responde. Reinicia Anki.');
            }

            // Otros errores
            console.error(`❌ [ankiService] Error desconocido:`, error.message);
            throw error;
        }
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
 * Get field names for a specific model
 */
export async function getModelFieldNames(modelName) {
    return await invoke('modelFieldNames', { modelName });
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
    console.log('🃏 [ankiService] Iniciando creación de tarjeta de vocabulario...');
    console.log('🃏 [ankiService] Palabra:', word);
    console.log('🃏 [ankiService] Deck:', deckName);

    // Ensure deck exists
    await createDeck(deckName);
    console.log('✅ [ankiService] Deck verificado/creado');

    // Get the correct model name
    const modelName = await getBasicModelName();
    console.log('✅ [ankiService] Modelo detectado:', modelName);

    // Create note with audio embedded
    const note = {
        deckName,
        modelName,
        fields: {
            Front: word,
            Back: `<b>Translation:</b> ${translation}<br><br><b>Context:</b> ${context}<br><br><b>Example:</b> ${example}`
        },
        tags: ['vocab', 'generated'],
        options: {
            allowDuplicate: false
        }
    };

    // Add audio if provided using AnkiConnect's audio field
    if (audioData && audioFilename) {
        console.log('🎵 [ankiService] Agregando audio a la tarjeta...');
        note.audio = [{
            data: audioData,
            filename: audioFilename,
            fields: ['Front']
        }];
    }

    console.log('📤 [ankiService] Enviando nota a Anki...');
    const result = await addNote(note);
    console.log('✅ [ankiService] Tarjeta creada con ID:', result);

    return result;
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
    console.log('🃏 [ankiService] Iniciando creación de tarjeta de speaking...');
    console.log('🃏 [ankiService] Deck:', deckName);

    await createDeck(deckName);
    console.log('✅ [ankiService] Deck verificado/creado');

    // Get the correct model name
    const modelName = await getBasicModelName();
    console.log('✅ [ankiService] Modelo detectado:', modelName);

    const note = {
        deckName,
        modelName,
        fields: {
            Front: `<b>Your attempt:</b><br>${original}`,
            Back: `<b>Corrected:</b><br>${corrected}<br><br><b>Explanation:</b><br>${explanation}`
        },
        tags: ['speaking', 'correction'],
        options: {
            allowDuplicate: true
        }
    };

    // Add audio files using AnkiConnect's audio field
    const audioFiles = [];

    if (originalAudioData && originalAudioFilename) {
        console.log('🎵 [ankiService] Agregando audio original...');
        audioFiles.push({
            data: originalAudioData,
            filename: originalAudioFilename,
            fields: ['Front']
        });
    }

    if (correctedAudioData && correctedAudioFilename) {
        console.log('🎵 [ankiService] Agregando audio corregido...');
        audioFiles.push({
            data: correctedAudioData,
            filename: correctedAudioFilename,
            fields: ['Back']
        });
    }

    if (audioFiles.length > 0) {
        note.audio = audioFiles;
    }

    console.log('📤 [ankiService] Enviando nota a Anki...');
    const result = await addNote(note);
    console.log('✅ [ankiService] Tarjeta creada con ID:', result);

    return result;
}

export default {
    checkConnection,
    getDeckNames,
    getModelNames,
    getModelFieldNames,
    createDeck,
    addNote,
    storeMediaFile,
    createVocabularyCard,
    createSpeakingCard
};
