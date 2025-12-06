# 🃏 Guía Completa de Configuración de Anki

## 📋 Requisitos Previos
- Anki Desktop instalado
- AnkiConnect add-on
- El servidor debe estar corriendo

## 1️⃣ Instalar AnkiConnect

### Paso a Paso:

1. **Abre Anki**

2. **Ve al menú de Add-ons:**
   - `Tools` → `Add-ons` → `Get Add-ons...`
   - O en español: `Herramientas` → `Complementos` → `Obtener complementos...`

3. **Ingresa el código:**
   ```
   2055492159
   ```

4. **Haz clic en OK**

5. **IMPORTANTE: Reinicia Anki completamente**
   - Cierra Anki
   - Vuelve a abrirlo

## 2️⃣ Configurar CORS en AnkiConnect

### ¿Por qué es necesario?
AnkiConnect necesita permitir conexiones desde tu aplicación web (localhost:5173 y localhost:3001).

### Configuración:

1. **Abre Anki**

2. **Ve a Add-ons:**
   - `Tools` → `Add-ons`
   - O: `Herramientas` → `Complementos`

3. **Selecciona "AnkiConnect"** en la lista

4. **Haz clic en "Config"** (botón abajo)

5. **Pega esta configuración:**

```json
{
    "apiKey": null,
    "apiLogPath": null,
    "ignoreOriginList": [],
    "webBindAddress": "127.0.0.1",
    "webBindPort": 8765,
    "webCorsOriginList": [
        "http://localhost",
        "http://localhost:3001",
        "http://localhost:5173"
    ]
}
```

6. **Haz clic en OK**

7. **IMPORTANTE: Reinicia Anki de nuevo**

## 3️⃣ Verificar la Instalación

### Método 1: Desde el navegador

1. **Abre tu navegador**

2. **Ve a:**
   ```
   http://localhost:8765
   ```

3. **Deberías ver:**
   ```json
   {
     "apiVersion": "AnkiConnect v.6"
   }
   ```

### Método 2: Desde la aplicación

1. **Inicia la aplicación:**
   ```bash
   npm run dev
   ```

2. **Abre:** http://localhost:5173

3. **En la página de inicio, verifica el estado de Anki:**
   - ✅ Debería decir: **"✓ Conectado correctamente"**
   - ❌ Si dice: **"✗ No se puede conectar"**, revisa los pasos anteriores

## 4️⃣ Modelos de Tarjetas (Card Types)

### El código ahora detecta automáticamente:

- ✅ **Basic** (Anki en inglés)
- ✅ **Básico** (Anki en español)
- ✅ **Basic (and reversed card)**
- ✅ **Básico (y tarjeta inversa)**
- ✅ Cualquier otro modelo disponible

### ¿Qué hace el código?

1. Obtiene la lista de modelos disponibles en tu Anki
2. Busca un modelo "Basic" o "Básico"
3. Si no encuentra ninguno, usa el primer modelo disponible
4. Si no hay modelos, muestra un error

## 5️⃣ Mazos (Decks)

### Mazos que se crean automáticamente:

1. **English::Vocabulary** - Para tarjetas de vocabulario
2. **English::Speaking** - Para correcciones de speaking

### Estructura de mazos:

```
English
├── Vocabulary
└── Speaking
```

Los mazos se crean automáticamente cuando añades la primera tarjeta.

## 🔧 Solución de Problemas

### ❌ "No se puede conectar a Anki"

**Posibles causas:**

1. **Anki no está abierto**
   - Solución: Abre Anki

2. **AnkiConnect no está instalado**
   - Solución: Instala el add-on (código: 2055492159)

3. **No reiniciaste Anki después de instalar**
   - Solución: Cierra y abre Anki

4. **CORS no configurado**
   - Solución: Configura webCorsOriginList (ver paso 2)

5. **Puerto 8765 ocupado**
   - Solución: Cierra otras aplicaciones que usen ese puerto

### ❌ "model was not found"

**Causas:**

1. No tienes el modelo "Basic" o "Básico"
   - Solución: El código ahora detecta automáticamente el modelo correcto

2. Anki está en otro idioma
   - Solución: El código soporta inglés y español automáticamente

### ❌ Error al crear tarjeta

**Verifica:**

1. ✅ Anki está abierto
2. ✅ AnkiConnect está instalado y configurado
3. ✅ Los campos Front y Back existen en el modelo
4. ✅ El mazo existe o puede ser creado

### ❌ Audio no se reproduce

**Verifica:**

1. El archivo de audio se generó correctamente (revisa `server/uploads/`)
2. El nombre del archivo es correcto
3. La sintaxis `[sound:filename.mp3]` está correcta

## 📝 Formato de Tarjetas

### Tarjeta de Vocabulario:

**Front:**
```
word
[sound:word_timestamp.mp3]
```

**Back:**
```
Translation: traducción
Context: contexto de uso
Example: ejemplo de uso
```

### Tarjeta de Speaking:

**Front:**
```
Your attempt: texto original
[sound:original_timestamp.mp3]
```

**Back:**
```
Corrected: texto corregido
[sound:corrected_timestamp.mp3]

Explanation: explicación del error
```

## 🧪 Probar la Conexión

### Desde la terminal:

```bash
# En Windows PowerShell:
Invoke-WebRequest -Uri http://localhost:8765 -Method POST -Body '{"action":"version","version":6}' -ContentType "application/json"

# Deberías ver:
# {"result": 6, "error": null}
```

### Desde la aplicación:

1. Ve a la página de inicio
2. Verifica el estado de Anki
3. Si está conectado, intenta crear una tarjeta de prueba

## ✅ Checklist Final

Antes de usar la aplicación, verifica:

- [ ] Anki está instalado
- [ ] AnkiConnect está instalado (código: 2055492159)
- [ ] Anki está abierto
- [ ] CORS está configurado en AnkiConnect
- [ ] http://localhost:8765 responde
- [ ] La aplicación muestra "Conectado correctamente"

---

**Si todo está configurado correctamente, ¡ya puedes empezar a crear tarjetas!** 🎉
