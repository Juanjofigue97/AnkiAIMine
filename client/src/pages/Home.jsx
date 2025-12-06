import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import { ankiAPI } from '../services/api';
import './Home.css';

export default function Home() {
    const [ankiStatus, setAnkiStatus] = useState({ checking: true, connected: false });

    useEffect(() => {
        checkAnkiConnection();
    }, []);

    const checkAnkiConnection = async () => {
        try {
            const result = await ankiAPI.checkConnection();
            setAnkiStatus({ checking: false, connected: result.connected });
        } catch (error) {
            setAnkiStatus({ checking: false, connected: false });
        }
    };

    return (
        <div className="home-page">
            <div className="hero-section">
                <h1 className="hero-title">
                    Bienvenido a <span className="gradient-text">English Master</span>
                </h1>
                <p className="hero-description">
                    Tu asistente personal para aprender inglés con IA y Anki
                </p>

                <div className="status-card">
                    <div className="status-header">
                        <h3>Estado de Anki</h3>
                        {ankiStatus.checking ? (
                            <Loader className="spinner-icon" size={20} />
                        ) : ankiStatus.connected ? (
                            <CheckCircle className="status-icon success" size={24} />
                        ) : (
                            <XCircle className="status-icon error" size={24} />
                        )}
                    </div>
                    <p className="status-text">
                        {ankiStatus.checking
                            ? 'Verificando conexión...'
                            : ankiStatus.connected
                                ? '✓ Conectado correctamente'
                                : '✗ No se puede conectar. Asegúrate de que Anki esté abierto con AnkiConnect instalado.'}
                    </p>
                    {!ankiStatus.connected && !ankiStatus.checking && (
                        <button className="btn btn-primary mt-md" onClick={checkAnkiConnection}>
                            Reintentar
                        </button>
                    )}
                </div>
            </div>

            <div className="features-grid">
                <div className="feature-card">
                    <div className="feature-icon">📚</div>
                    <h3 className="feature-title">Texto a Tarjeta</h3>
                    <p className="feature-description">
                        Selecciona palabras o frases de textos y créa tarjetas de Anki automáticamente con traducción, contexto y audio.
                    </p>
                </div>

                <div className="feature-card">
                    <div className="feature-icon">🎤</div>
                    <h3 className="feature-title">Práctica de Speaking</h3>
                    <p className="feature-description">
                        Graba tu voz, obtén correcciones gramaticales y de pronunciación, y genera tarjetas para estudiar tus errores.
                    </p>
                </div>

                <div className="feature-card">
                    <div className="feature-icon">💬</div>
                    <h3 className="feature-title">Conversación</h3>
                    <p className="feature-description">
                        Mantén conversaciones en inglés por voz, recibe correcciones en tiempo real y guarda tus errores como tarjetas.
                    </p>
                </div>
            </div>

            <div className="info-section">
                <h2 className="section-title">¿Cómo funciona?</h2>
                <div className="steps-grid">
                    <div className="step-card">
                        <div className="step-number">1</div>
                        <h4>Configura tu API Key</h4>
                        <p>Añade tu clave de API de OpenAI en el archivo .env del servidor</p>
                    </div>
                    <div className="step-card">
                        <div className="step-number">2</div>
                        <h4>Abre Anki</h4>
                        <p>Asegúrate de tener Anki abierto con el complemento AnkiConnect instalado</p>
                    </div>
                    <div className="step-card">
                        <div className="step-number">3</div>
                        <h4>Comienza a Aprender</h4>
                        <p>Utiliza cualquiera de las herramientas para mejorar tu inglés</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
