# 🔧 Corrección de Integración con AnkiConnect

## 📋 Problema Identificado

El sistema estaba usando dos llamadas separadas para agregar tarjetas con audio:
1. `storeMediaFile` - para guardar el audio
2. `addNote` - para crear la tarjeta con referencia `[sound:filename.mp3]`

Este método puede causar problemas de sincronización y errores si AnkiConnect no procesa correctamente los archivos.

## ✅ Solución Implementada

Ahora usamos el método **recomendado por AnkiConnect**: el campo `audio` dentro de `addNote`.

### Ventajas:
- ✅ **Una sola llamada API** - más eficiente y confiable
- ✅ **Manejo automático** - AnkiConnect gestiona el almacenamiento del audio
- ✅ **Menos errores** - no hay problemas de sincronización
- ✅ **Mejor logging** - mensajes de debug más claros

## 🔄 Cambios Realizados

### 1. `createVocabularyCard` (Tarjetas de Vocabulario)

**Antes:**
```javascript
// Guardaba audio por separado
await storeMediaFile(audioFilename, audioData);

// Luego creaba la nota con referencia manual
fields: {
    Front: `${word}<br>[sound:${audioFilename}]`
}
```

**Ahora:**
```javascript
// Todo en una sola llamada
const note = {
    fields: {
        Front: word  // Sin referencia manual
    },
    audio: [{
        data: audioData,
        filename: audioFilename,
        fields: ['Front']  // AnkiConnect lo agrega automáticamente
    }]
};
```

### 2. `createSpeakingCard` (Tarjetas de Speaking)

**Ahora soporta múltiples archivos de audio:**
```javascript
note.audio = [
    {
        data: originalAudioData,
        filename: originalAudioFilename,
        fields: ['Front']
    },
    {
        data: correctedAudioData,
        filename: correctedAudioFilename,
        fields: ['Back']
    }
];
```

## 🧪 Cómo Probar

### 1. Asegúrate de que Anki esté corriendo
```bash
# Verifica la conexión
curl -X POST http://localhost:8765 -d '{"action":"version","version":6}'
```

### 2. Inicia el servidor en modo debug
```bash
npm run debug
```

### 3. Prueba crear una tarjeta de vocabulario

1. Ve a http://localhost:5173
2. Selecciona una palabra en un texto
3. Observa los logs en la terminal:

```
📝 [DEBUG] Iniciando análisis de texto...
🤖 [DEBUG] Llamando a OpenAI para analizar texto...
✅ [DEBUG] Análisis completado
🎵 [DEBUG] Generando audio...
✅ [DEBUG] Audio generado correctamente
🃏 [ankiService] Iniciando creación de tarjeta de vocabulario...
🃏 [ankiService] Palabra: example
🃏 [ankiService] Deck: English::Vocabulary
✅ [ankiService] Deck verificado/creado
✅ [ankiService] Modelo detectado: Basic
🎵 [ankiService] Agregando audio a la tarjeta...
📤 [ankiService] Enviando nota a Anki...
✅ [ankiService] Tarjeta creada con ID: 1234567890
```

### 4. Verifica en Anki

1. Abre Anki
2. Ve al deck `English::Vocabulary`
3. Abre la tarjeta recién creada
4. **Verifica que el audio se reproduzca automáticamente** al hacer clic en el botón de reproducción

## 🐛 Debugging

### Si ves errores, revisa:

1. **Error de conexión:**
   ```
   Cannot connect to Anki. Please ensure Anki is running with AnkiConnect installed.
   ```
   → Solución: Abre Anki y verifica que AnkiConnect esté instalado

2. **Error de modelo:**
   ```
   model was not found
   ```
   → Solución: El código detecta automáticamente el modelo correcto

3. **Error al agregar nota:**
   ```
   Error in /analyze/text: ...
   ```
   → Revisa los logs completos en la terminal para ver el stack trace

## 📊 Logs Mejorados

Ahora cada paso tiene logs claros:
- 🃏 = Operaciones de Anki
- ✅ = Operación exitosa
- 🎵 = Procesamiento de audio
- 📤 = Enviando datos
- ❌ = Error

## 🔍 Verificación de Formato de Audio

El audio se envía en **base64** a AnkiConnect:
```javascript
const audioBuffer = fs.readFileSync(audioPath);
const audioData = audioBuffer.toString('base64');
```

AnkiConnect lo decodifica y guarda automáticamente en la carpeta de medios de Anki.

## 📚 Referencia

- [AnkiConnect API - addNote](https://foosoft.net/projects/anki-connect/)
- Campo `audio` acepta un array de objetos con:
  - `data`: string base64 del archivo
  - `filename`: nombre del archivo
  - `fields`: array de campos donde insertar el audio

---

**¡Los cambios ya están aplicados! Prueba crear una tarjeta y verifica que funcione correctamente.** 🎉
