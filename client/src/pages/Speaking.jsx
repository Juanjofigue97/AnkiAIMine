import { useState, useRef } from 'react';
import { Mic, Square, Volume2, Check, Loader, Save } from 'lucide-react';
import { analyzeAPI } from '../services/api';
import './Speaking.css';

export default function Speaking() {
    const [recording, setRecording] = useState(false);
    const [audioBlob, setAudioBlob] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState(null);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                setAudioBlob(blob);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setRecording(true);
        } catch (error) {
            console.error('Error accessing microphone:', error);
            alert('Error al acceder al micrófono: ' + error.message);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && recording) {
            mediaRecorderRef.current.stop();
            setRecording(false);
        }
    };

    const analyzeRecording = async () => {
        if (!audioBlob) return;

        setAnalyzing(true);
        setResult(null);
        setSaved(false);

        try {
            const file = new File([audioBlob], 'recording.webm', { type: 'audio/webm' });
            const response = await analyzeAPI.analyzeSpeech(file);
            setResult(response);
        } catch (error) {
            console.error('Error analyzing speech:', error);
            alert('Error al analizar la grabación: ' + error.message);
        } finally {
            setAnalyzing(false);
        }
    };

    const playAudio = (url) => {
        const audio = new Audio(`http://localhost:3001${url}`);
        audio.play();
    };

    const saveToAnki = async () => {
        if (!result) return;

        setSaving(true);

        try {
            // Leer configuración
            const savedConfig = localStorage.getItem('ankiConfig');
            let deckName = 'English::Speaking'; // Valor por defecto

            if (savedConfig) {
                const config = JSON.parse(savedConfig);
                if (config.speaking && config.speaking.deck) {
                    deckName = config.speaking.deck;
                }
            }

            await analyzeAPI.speechToCard({
                original: result.transcription,
                corrected: result.analysis.corrected,
                explanation: result.analysis.explanation,
                originalAudioFilename: result.originalAudioFilename,
                correctedAudioFilename: result.correctedAudioFilename,
                deckName
            });

            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (error) {
            console.error('Error saving to Anki:', error);
            alert('Error al guardar en Anki: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="speaking-page">
            <div className="page-header">
                <h1 className="page-title">🎤 Práctica de Speaking</h1>
                <p className="page-description">
                    Graba tu voz hablando en inglés, recibe feedback automático y crea tarjetas de Anki para mejorar.
                </p>
            </div>

            <div className="content-grid">
                <div className="recording-section">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Grabación</h3>
                            <p className="card-description">
                                Presiona el botón para grabar tu voz
                            </p>
                        </div>

                        <div className="recording-controls">
                            {!recording ? (
                                <button
                                    className="record-btn"
                                    onClick={startRecording}
                                    disabled={analyzing}
                                >
                                    <Mic size={48} />
                                    <span>Iniciar Grabación</span>
                                </button>
                            ) : (
                                <button
                                    className="record-btn recording"
                                    onClick={stopRecording}
                                >
                                    <Square size={48} />
                                    <span>Detener Grabación</span>
                                    <div className="recording-indicator">
                                        <span className="recording-dot"></span>
                                        Grabando...
                                    </div>
                                </button>
                            )}
                        </div>

                        {audioBlob && !recording && (
                            <div className="audio-preview fade-in">
                                <p className="preview-text">✓ Grabación lista</p>
                                <button
                                    className="btn btn-primary btn-lg w-full"
                                    onClick={analyzeRecording}
                                    disabled={analyzing}
                                >
                                    {analyzing ? (
                                        <>
                                            <Loader className="spinner-icon" size={20} />
                                            Analizando...
                                        </>
                                    ) : (
                                        <>
                                            ✨ Analizar mi Pronunciación
                                        </>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="results-section">
                    {result && (
                        <div className="card fade-in">
                            <div className="card-header">
                                <h3 className="card-title">Análisis y Correcciones</h3>
                            </div>

                            <div className="analysis-grid">
                                <div className="analysis-card original">
                                    <div className="analysis-header">
                                        <span className="analysis-label">Tu versión</span>
                                        <button
                                            className="audio-btn-small"
                                            onClick={() => playAudio(result.originalAudioUrl)}
                                        >
                                            <Volume2 size={16} />
                                        </button>
                                    </div>
                                    <p className="analysis-text">{result.transcription}</p>
                                </div>

                                <div className="analysis-card corrected">
                                    <div className="analysis-header">
                                        <span className="analysis-label">Versión correcta</span>
                                        <button
                                            className="audio-btn-small"
                                            onClick={() => playAudio(result.correctedAudioUrl)}
                                        >
                                            <Volume2 size={16} />
                                        </button>
                                    </div>
                                    <p className="analysis-text">{result.analysis.corrected}</p>
                                </div>
                            </div>

                            <div className="explanation-section">
                                <h4 className="explanation-title">📝 Explicación</h4>
                                <p className="explanation-text">{result.analysis.explanation}</p>
                            </div>

                            {result.analysis.tips && (
                                <div className="tips-section">
                                    <h4 className="tips-title">💡 Consejos</h4>
                                    <p className="tips-text">{result.analysis.tips}</p>
                                </div>
                            )}

                            <button
                                className="btn btn-success btn-lg w-full mt-lg"
                                onClick={saveToAnki}
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <Loader className="spinner-icon" size={20} />
                                        Guardando...
                                    </>
                                ) : saved ? (
                                    <>
                                        <Check size={20} />
                                        ¡Guardado en Anki!
                                    </>
                                ) : (
                                    <>
                                        <Save size={20} />
                                        Guardar como Tarjeta de Anki
                                    </>
                                )}
                            </button>
                        </div>
                    )}

                    {!result && (
                        <div className="placeholder-card">
                            <div className="placeholder-icon">🎯</div>
                            <h3>Esperando análisis...</h3>
                            <p>Graba tu voz y presiona analizar para ver los resultados</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
