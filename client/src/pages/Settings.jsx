import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ankiService from '../services/ankiService';
import '../styles/Settings.css';

function Settings() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Datos de Anki
    const [decks, setDecks] = useState([]);
    const [models, setModels] = useState([]);
    const [selectedModel, setSelectedModel] = useState('');
    const [modelFields, setModelFields] = useState([]);

    // Configuración de Vocabulario
    const [vocabConfig, setVocabConfig] = useState({
        deck: 'English::Vocabulary',
        model: '',
        fields: {
            word: 'Front',
            translation: 'Back',
            context: 'Back',
            example: 'Back',
            audio: 'Front'
        },
        tags: ['vocab', 'generated']
    });

    // Configuración de Speaking
    const [speakingConfig, setSpeakingConfig] = useState({
        deck: 'English::Speaking',
        model: '',
        fields: {
            original: 'Front',
            corrected: 'Back',
            explanation: 'Back',
            originalAudio: 'Front',
            correctedAudio: 'Back'
        },
        tags: ['speaking', 'correction']
    });

    useEffect(() => {
        loadAnkiData();
        loadSavedConfig();
    }, []);

    const loadAnkiData = async () => {
        try {
            setLoading(true);

            // Verificar conexión
            const connection = await ankiService.checkConnection();
            if (!connection.connected) {
                setMessage({
                    type: 'error',
                    text: '❌ No se puede conectar a Anki. Asegúrate de que Anki esté abierto.'
                });
                setLoading(false);
                return;
            }

            // Obtener decks y modelos
            const [deckNames, modelNames] = await Promise.all([
                ankiService.getDeckNames(),
                ankiService.getModelNames()
            ]);

            setDecks(deckNames);
            setModels(modelNames);

            // Seleccionar modelo por defecto
            const defaultModel = modelNames.find(m => m === 'Basic' || m === 'Básico') || modelNames[0];
            setSelectedModel(defaultModel);

            if (defaultModel) {
                await loadModelFields(defaultModel);
            }

            setLoading(false);
        } catch (error) {
            console.error('Error loading Anki data:', error);
            setMessage({ type: 'error', text: `Error: ${error.message}` });
            setLoading(false);
        }
    };

    const loadModelFields = async (modelName) => {
        try {
            const fields = await ankiService.getModelFieldNames(modelName);
            setModelFields(fields);
        } catch (error) {
            console.error('Error loading model fields:', error);
        }
    };

    const loadSavedConfig = () => {
        const saved = localStorage.getItem('ankiConfig');
        if (saved) {
            const config = JSON.parse(saved);
            if (config.vocab) setVocabConfig(config.vocab);
            if (config.speaking) setSpeakingConfig(config.speaking);
        }
    };

    const handleSaveConfig = () => {
        try {
            setSaving(true);

            const config = {
                vocab: vocabConfig,
                speaking: speakingConfig
            };

            localStorage.setItem('ankiConfig', JSON.stringify(config));

            setMessage({ type: 'success', text: '✅ Configuración guardada exitosamente' });
            setSaving(false);

            // Limpiar mensaje después de 3 segundos
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        } catch (error) {
            setMessage({ type: 'error', text: `Error al guardar: ${error.message}` });
            setSaving(false);
        }
    };

    const handleModelChange = async (modelName) => {
        setSelectedModel(modelName);
        await loadModelFields(modelName);

        // Actualizar ambas configuraciones con el nuevo modelo
        setVocabConfig(prev => ({ ...prev, model: modelName }));
        setSpeakingConfig(prev => ({ ...prev, model: modelName }));
    };

    if (loading) {
        return (
            <div className="settings-container">
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Cargando configuración de Anki...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="settings-container">
            <div className="settings-header">
                <button className="back-button" onClick={() => navigate('/')}>
                    ← Volver
                </button>
                <h1>⚙️ Configuración de Anki</h1>
            </div>

            {message.text && (
                <div className={`message ${message.type}`}>
                    {message.text}
                </div>
            )}

            <div className="settings-content">
                {/* Configuración Global */}
                <section className="config-section">
                    <h2>🔌 Conexión con AnkiConnect</h2>
                    <div className="config-group">
                        <label>Modelo de Tarjeta</label>
                        <select
                            value={selectedModel}
                            onChange={(e) => handleModelChange(e.target.value)}
                            className="config-select"
                        >
                            {models.map(model => (
                                <option key={model} value={model}>{model}</option>
                            ))}
                        </select>
                        <p className="config-hint">
                            Modelo que se usará para crear las tarjetas
                        </p>
                    </div>
                </section>

                {/* Configuración de Vocabulario */}
                <section className="config-section">
                    <h2>📚 Tarjetas de Vocabulario</h2>

                    <div className="config-group">
                        <label>Deck (Mazo)</label>
                        <select
                            value={vocabConfig.deck}
                            onChange={(e) => setVocabConfig(prev => ({ ...prev, deck: e.target.value }))}
                            className="config-select"
                        >
                            {decks.map(deck => (
                                <option key={deck} value={deck}>{deck}</option>
                            ))}
                        </select>
                    </div>

                    <div className="config-group">
                        <label>Mapeo de Campos</label>
                        <div className="field-mapping">
                            <div className="field-row">
                                <span className="field-label">Palabra:</span>
                                <select
                                    value={vocabConfig.fields.word}
                                    onChange={(e) => setVocabConfig(prev => ({
                                        ...prev,
                                        fields: { ...prev.fields, word: e.target.value }
                                    }))}
                                    className="field-select"
                                >
                                    {modelFields.map(field => (
                                        <option key={field} value={field}>{field}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="field-row">
                                <span className="field-label">Audio:</span>
                                <select
                                    value={vocabConfig.fields.audio}
                                    onChange={(e) => setVocabConfig(prev => ({
                                        ...prev,
                                        fields: { ...prev.fields, audio: e.target.value }
                                    }))}
                                    className="field-select"
                                >
                                    {modelFields.map(field => (
                                        <option key={field} value={field}>{field}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="field-row">
                                <span className="field-label">Traducción/Contexto/Ejemplo:</span>
                                <select
                                    value={vocabConfig.fields.translation}
                                    onChange={(e) => setVocabConfig(prev => ({
                                        ...prev,
                                        fields: {
                                            ...prev.fields,
                                            translation: e.target.value,
                                            context: e.target.value,
                                            example: e.target.value
                                        }
                                    }))}
                                    className="field-select"
                                >
                                    {modelFields.map(field => (
                                        <option key={field} value={field}>{field}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="config-group">
                        <label>Tags (Etiquetas)</label>
                        <input
                            type="text"
                            value={vocabConfig.tags.join(', ')}
                            onChange={(e) => setVocabConfig(prev => ({
                                ...prev,
                                tags: e.target.value.split(',').map(t => t.trim()).filter(t => t)
                            }))}
                            className="config-input"
                            placeholder="vocab, generated"
                        />
                        <p className="config-hint">Separar con comas</p>
                    </div>
                </section>

                {/* Configuración de Speaking */}
                <section className="config-section">
                    <h2>🎤 Tarjetas de Speaking</h2>

                    <div className="config-group">
                        <label>Deck (Mazo)</label>
                        <select
                            value={speakingConfig.deck}
                            onChange={(e) => setSpeakingConfig(prev => ({ ...prev, deck: e.target.value }))}
                            className="config-select"
                        >
                            {decks.map(deck => (
                                <option key={deck} value={deck}>{deck}</option>
                            ))}
                        </select>
                    </div>

                    <div className="config-group">
                        <label>Mapeo de Campos</label>
                        <div className="field-mapping">
                            <div className="field-row">
                                <span className="field-label">Tu Intento:</span>
                                <select
                                    value={speakingConfig.fields.original}
                                    onChange={(e) => setSpeakingConfig(prev => ({
                                        ...prev,
                                        fields: { ...prev.fields, original: e.target.value }
                                    }))}
                                    className="field-select"
                                >
                                    {modelFields.map(field => (
                                        <option key={field} value={field}>{field}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="field-row">
                                <span className="field-label">Corrección/Explicación:</span>
                                <select
                                    value={speakingConfig.fields.corrected}
                                    onChange={(e) => setSpeakingConfig(prev => ({
                                        ...prev,
                                        fields: {
                                            ...prev.fields,
                                            corrected: e.target.value,
                                            explanation: e.target.value
                                        }
                                    }))}
                                    className="field-select"
                                >
                                    {modelFields.map(field => (
                                        <option key={field} value={field}>{field}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="config-group">
                        <label>Tags (Etiquetas)</label>
                        <input
                            type="text"
                            value={speakingConfig.tags.join(', ')}
                            onChange={(e) => setSpeakingConfig(prev => ({
                                ...prev,
                                tags: e.target.value.split(',').map(t => t.trim()).filter(t => t)
                            }))}
                            className="config-input"
                            placeholder="speaking, correction"
                        />
                        <p className="config-hint">Separar con comas</p>
                    </div>
                </section>

                {/* Botones de Acción */}
                <div className="settings-actions">
                    <button
                        className="btn-secondary"
                        onClick={() => navigate('/')}
                    >
                        Cancelar
                    </button>
                    <button
                        className="btn-primary"
                        onClick={handleSaveConfig}
                        disabled={saving}
                    >
                        {saving ? 'Guardando...' : '💾 Guardar Configuración'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Settings;
