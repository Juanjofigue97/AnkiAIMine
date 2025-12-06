import { useState, useRef, useEffect } from 'react';
import { Send, Mic, Square, Volume2, Save, Loader, Trash2 } from 'lucide-react';
import { conversationAPI, analyzeAPI } from '../services/api';
import './Conversation.css';

export default function Conversation() {
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(false);
    const [recording, setRecording] = useState(false);
    const [sessionId] = useState('default');

    const messagesEndRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const sendTextMessage = async () => {
        if (!inputText.trim()) return;

        const userMessage = inputText;
        setInputText('');
        setMessages(prev => [...prev, { role: 'user', content: userMessage, type: 'text' }]);
        setLoading(true);

        try {
            const response = await conversationAPI.chat(userMessage, sessionId);
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: response.response,
                type: 'text'
            }]);
        } catch (error) {
            console.error('Error sending message:', error);
            setMessages(prev => [...prev, {
                role: 'error',
                content: 'Error al enviar el mensaje',
                type: 'text'
            }]);
        } finally {
            setLoading(false);
        }
    };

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

            mediaRecorder.onstop = async () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                stream.getTracks().forEach(track => track.stop());
                await sendVoiceMessage(blob);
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

    const sendVoiceMessage = async (audioBlob) => {
        setLoading(true);

        try {
            const file = new File([audioBlob], 'voice-message.webm', { type: 'audio/webm' });
            const response = await conversationAPI.voiceChat(file, sessionId);

            setMessages(prev => [
                ...prev,
                {
                    role: 'user',
                    content: response.userMessage,
                    type: 'voice',
                    analysis: response.analysis
                },
                {
                    role: 'assistant',
                    content: response.aiResponse,
                    type: 'voice',
                    audioUrl: response.responseAudioUrl
                }
            ]);
        } catch (error) {
            console.error('Error sending voice message:', error);
            setMessages(prev => [...prev, {
                role: 'error',
                content: 'Error al procesar el mensaje de voz',
                type: 'text'
            }]);
        } finally {
            setLoading(false);
        }
    };

    const playAudio = (url) => {
        const audio = new Audio(`http://localhost:3001${url}`);
        audio.play();
    };

    const saveErrorToAnki = async (message) => {
        try {
            await analyzeAPI.speechToCard({
                original: message.content,
                corrected: message.analysis.corrected,
                explanation: message.analysis.explanation,
                originalAudioFilename: '',
                correctedAudioFilename: ''
            });
            alert('¡Error guardado en Anki!');
        } catch (error) {
            console.error('Error saving to Anki:', error);
            alert('Error al guardar en Anki');
        }
    };

    const clearConversation = async () => {
        if (confirm('¿Estás seguro de que quieres borrar la conversación?')) {
            try {
                await conversationAPI.clearHistory(sessionId);
                setMessages([]);
            } catch (error) {
                console.error('Error clearing conversation:', error);
            }
        }
    };

    return (
        <div className="conversation-page">
            <div className="page-header">
                <div>
                    <h1 className="page-title">💬 Modo Conversación</h1>
                    <p className="page-description">
                        Practica inglés conversando con IA. Recibe feedback en tiempo real.
                    </p>
                </div>
                <button className="btn btn-secondary" onClick={clearConversation}>
                    <Trash2 size={18} />
                    Limpiar Chat
                </button>
            </div>

            <div className="chat-container card">
                <div className="messages-area">
                    {messages.length === 0 && (
                        <div className="empty-state">
                            <div className="empty-icon">👋</div>
                            <h3>¡Hola! Comencemos a conversar</h3>
                            <p>Escribe un mensaje o graba tu voz para practicar tu inglés</p>
                        </div>
                    )}

                    {messages.map((message, index) => (
                        <div
                            key={index}
                            className={`message ${message.role} ${message.type}`}
                        >
                            <div className="message-content">
                                <p>{message.content}</p>

                                {message.audioUrl && (
                                    <button
                                        className="message-audio-btn"
                                        onClick={() => playAudio(message.audioUrl)}
                                    >
                                        <Volume2 size={16} />
                                        Escuchar
                                    </button>
                                )}

                                {message.analysis && message.analysis.corrected !== message.content && (
                                    <div className="message-correction">
                                        <div className="correction-header">
                                            <span className="correction-label">✏️ Corrección sugerida:</span>
                                            <button
                                                className="correction-save-btn"
                                                onClick={() => saveErrorToAnki(message)}
                                            >
                                                <Save size={14} />
                                            </button>
                                        </div>
                                        <p className="correction-text">{message.analysis.corrected}</p>
                                        <p className="correction-explanation">{message.analysis.explanation}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <div className="message assistant">
                            <div className="message-content">
                                <div className="typing-indicator">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                <div className="input-area">
                    <input
                        type="text"
                        className="chat-input"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && sendTextMessage()}
                        placeholder="Escribe un mensaje en inglés..."
                        disabled={loading || recording}
                    />

                    <button
                        className="btn btn-primary"
                        onClick={sendTextMessage}
                        disabled={loading || !inputText.trim() || recording}
                    >
                        <Send size={20} />
                    </button>

                    <button
                        className={`btn ${recording ? 'btn-danger' : 'btn-secondary'}`}
                        onClick={recording ? stopRecording : startRecording}
                        disabled={loading}
                    >
                        {recording ? <Square size={20} /> : <Mic size={20} />}
                    </button>
                </div>
            </div>
        </div>
    );
}
