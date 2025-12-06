import { useState } from 'react';
import { Sparkles, Check, Loader, Volume2 } from 'lucide-react';
import { analyzeAPI } from '../services/api';
import './TextCapture.css';

export default function TextCapture() {
    const [text, setText] = useState('');
    const [selectedWord, setSelectedWord] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [success, setSuccess] = useState(false);

    const handleAnalyze = async () => {
        if (!text || !selectedWord) {
            alert('Por favor ingresa un texto y selecciona una palabra o frase');
            return;
        }

        setLoading(true);
        setResult(null);
        setSuccess(false);

        try {
            const response = await analyzeAPI.analyzeText(text, selectedWord);
            setResult(response);
            setSuccess(true);

            // Reset success message after 3 seconds
            setTimeout(() => setSuccess(false), 3000);
        } catch (error) {
            console.error('Error analyzing text:', error);
            alert('Error al analizar el texto: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const playAudio = () => {
        if (result?.audioUrl) {
            const audio = new Audio(`http://localhost:3001${result.audioUrl}`);
            audio.play();
        }
    };

    return (
        <div className="text-capture-page">
            <div className="page-header">
                <h1 className="page-title">📚 Texto a Tarjeta de Anki</h1>
                <p className="page-description">
                    Pega un texto, selecciona una palabra o frase, y genera automáticamente una tarjeta de Anki con traducción, contexto y audio.
                </p>
            </div>

            <div className="content-grid">
                <div className="input-section">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Texto de Origen</h3>
                            <p className="card-description">
                                Pega aquí el texto del que quieres aprender vocabulario
                            </p>
                        </div>

                        <textarea
                            className="textarea"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Ejemplo: The ephemeral beauty of cherry blossoms reminds us to appreciate the fleeting moments in life."
                            rows={8}
                        />

                        <div className="input-group mt-md">
                            <label className="input-label">Palabra o Frase a Estudiar</label>
                            <input
                                type="text"
                                className="input"
                                value={selectedWord}
                                onChange={(e) => setSelectedWord(e.target.value)}
                                placeholder="Ejemplo: ephemeral"
                            />
                        </div>

                        <button
                            className="btn btn-primary btn-lg w-full mt-lg"
                            onClick={handleAnalyze}
                            disabled={loading || !text || !selectedWord}
                        >
                            {loading ? (
                                <>
                                    <Loader className="spinner-icon" size={20} />
                                    Procesando...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={20} />
                                    Crear Tarjeta de Anki
                                </>
                            )}
                        </button>

                        {success && (
                            <div className="success-message fade-in">
                                <Check size={20} />
                                ¡Tarjeta creada exitosamente en Anki!
                            </div>
                        )}
                    </div>
                </div>

                <div className="result-section">
                    {result && (
                        <div className="card fade-in">
                            <div className="card-header">
                                <h3 className="card-title">Resultados</h3>
                            </div>

                            <div className="result-item">
                                <div className="result-label">Palabra/Frase</div>
                                <div className="result-value">
                                    {selectedWord}
                                    <button className="audio-btn" onClick={playAudio}>
                                        <Volume2 size={18} />
                                    </button>
                                </div>
                            </div>

                            <div className="result-item">
                                <div className="result-label">Traducción</div>
                                <div className="result-value">{result.analysis.translation}</div>
                            </div>

                            <div className="result-item">
                                <div className="result-label">Contexto</div>
                                <div className="result-value">{result.analysis.context}</div>
                            </div>

                            <div className="result-item">
                                <div className="result-label">Ejemplo</div>
                                <div className="result-value example-text">
                                    "{result.analysis.example}"
                                </div>
                            </div>
                        </div>
                    )}

                    {!result && (
                        <div className="placeholder-card">
                            <div className="placeholder-icon">✨</div>
                            <h3>Esperando análisis...</h3>
                            <p>Los resultados aparecerán aquí una vez procesados</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
