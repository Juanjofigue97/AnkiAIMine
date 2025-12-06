# English Master - Sistema de Aprendizaje de Inglés

Un sistema completo para aprender inglés con IA que se integra con Anki.

## 🌟 Características

- **Texto a Tarjeta**: Selecciona palabras o frases de textos y crea tarjetas de Anki automáticamente con traducción, contexto y audio.
- **Práctica de Speaking**: Graba tu voz, obtén correcciones de gramática y pronunciación, y genera tarjetas para estudiar tus errores.
- **Modo Conversación**: Mantén conversaciones en inglés por voz, recibe correcciones en tiempo real y guarda errores como tarjetas.

## 🔧 Requisitos Previos

1. **Node.js** (v18 o superior)
2. **Anki** con el complemento **AnkiConnect** instalado
3. **OpenAI API Key**

### Configurar AnkiConnect

1. Abre Anki
2. Ve a `Tools` → `Add-ons` → `Get Add-ons`
3. Ingresa el código: `2055492159`
4. Reinicia Anki
5. Asegúrate de que Anki esté corriendo mientras usas la aplicación

## 📦 Instalación

1. Clona o descarga este repositorio

2. Instala todas las dependencias:
```bash
npm run install-all
```

3. Configura tu API Key de OpenAI:
   - Abre `server/.env`
   - Añade tu API Key: `OPENAI_API_KEY=tu_clave_aqui`

## 🚀 Uso

1. Asegúrate de que **Anki esté abierto**

2. Inicia la aplicación:
```bash
npm run dev
```

3. Abre tu navegador en:
   - Frontend: `http://localhost:5173`
   - Backend: `http://localhost:3001`

## 📝 Estructura del Proyecto

```
English_Software/
├── client/          # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── index.css
│   └── package.json
├── server/          # Backend (Node.js + Express)
│   ├── services/    # AnkiConnect y OpenAI
│   ├── routes/      # API endpoints
│   ├── uploads/     # Archivos de audio
│   └── package.json
└── package.json     # Scripts raíz
```

## 🎯 Cómo Usar Cada Función

### Texto a Tarjeta
1. Pega un texto en inglés
2. Escribe la palabra o frase que quieres estudiar
3. Haz clic en "Crear Tarjeta de Anki"
4. La tarjeta se agregará automáticamente a Anki con audio

### Práctica de Speaking
1. Haz clic en "Iniciar Grabación"
2. Habla en inglés
3. Haz clic en "Detener Grabación"
4. Haz clic en "Analizar mi Pronunciación"
5. Revisa las correcciones y guarda en Anki si lo deseas

### Modo Conversación
1. Escribe o graba mensajes de voz
2. Conversa con la IA en inglés
3. Recibe correcciones automáticas
4. Guarda tus errores como tarjetas de Anki

## 🛠️ Tecnologías Utilizadas

- **Frontend**: React, React Router, Axios
- **Backend**: Node.js, Express, Multer
- **IA**: OpenAI (GPT-4o, Whisper, TTS)
- **SRS**: Anki + AnkiConnect

## ⚠️ Solución de Problemas

**Anki no se conecta:**
- Asegúrate de que Anki esté abierto
- Verifica que AnkiConnect esté instalado
- Reinicia Anki

**Error de API:**
- Verifica que tu OpenAI API Key sea válida
- Asegúrate de tener créditos en tu cuenta de OpenAI

**Micrófono no funciona:**
- Permite el acceso al micrófono en tu navegador
- Usa HTTPS o localhost

## 📄 Licencia

ISC

---

¡Disfruta aprendiendo inglés! 🎓
