# 🔧 Solución al Error ECONNRESET

## 📋 Problema Identificado

El diagnóstico muestra:
- ✅ Anki está corriendo
- ✅ AnkiConnect funciona (versión 6)
- ✅ Puede leer modelos
- ❌ **ECONNRESET** al hacer múltiples peticiones

## 🎯 Causa

AnkiConnect está cerrando la conexión después de algunas peticiones. Esto ocurre por:
1. Configuración de CORS incompleta
2. Versión antigua de AnkiConnect
3. Configuración de red restrictiva

## ✅ SOLUCIÓN PASO A PASO

### 1. Actualizar AnkiConnect

1. **Abre Anki**
2. **Ve a:** Tools → Add-ons
3. **Selecciona:** AnkiConnect
4. **Haz clic en:** "Check for Updates"
5. **Si hay actualización, instálala**
6. **Reinicia Anki**

### 2. Configurar CORS Correctamente

1. **Abre Anki**
2. **Ve a:** Tools → Add-ons
3. **Selecciona:** AnkiConnect
4. **Haz clic en:** Config (botón abajo)
5. **Pega EXACTAMENTE esta configuración:**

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
        "http://localhost:5173",
        "http://127.0.0.1",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:5173"
    ]
}
```

6. **Haz clic en:** OK
7. **IMPORTANTE:** Cierra Anki COMPLETAMENTE
8. **Vuelve a abrir Anki**

### 3. Verificar que Funcionó

Ejecuta el diagnóstico de nuevo:

```bash
node server/diagnose-anki.js
```

Deberías ver:
```
Conexión:          ✅
CORS:              ✅
Modelos:           ✅
Decks:             ✅
Crear tarjeta:     ✅
```

## 🔄 Solución Alternativa (Si lo anterior no funciona)

### Reinstalar AnkiConnect

1. **Abre Anki**
2. **Ve a:** Tools → Add-ons
3. **Selecciona:** AnkiConnect
4. **Haz clic en:** Delete
5. **Reinicia Anki**
6. **Ve a:** Tools → Add-ons → Get Add-ons
7. **Ingresa código:** `2055492159`
8. **Haz clic en:** OK
9. **Reinicia Anki**
10. **Configura CORS** (paso 2 arriba)
11. **Reinicia Anki de nuevo**

## 🧪 Probar la Aplicación

Una vez que el diagnóstico pase todas las pruebas:

1. **Inicia la aplicación:**
   ```bash
   npm run debug
   ```

2. **Ve a:** http://localhost:5173

3. **Prueba crear una tarjeta**

4. **Observa los logs** - ahora deberías ver:
   ```
   🔌 [ankiService] Enviando acción: modelNames (intento 1/3)
   ✅ [ankiService] Acción modelNames completada exitosamente
   🔌 [ankiService] Enviando acción: createDeck (intento 1/3)
   ✅ [ankiService] Acción createDeck completada exitosamente
   ```

## 📊 Mejoras Implementadas

El código ahora tiene:
- ✅ **Reintentos automáticos** (3 intentos)
- ✅ **Timeout de 5 segundos** por petición
- ✅ **Mensajes de error claros** con soluciones
- ✅ **Logs detallados** de cada operación

## ❓ Si Aún Tienes Problemas

1. **Verifica el firewall de Windows:**
   - Asegúrate de que no esté bloqueando el puerto 8765

2. **Verifica que no haya otro programa usando el puerto 8765:**
   ```powershell
   netstat -ano | findstr :8765
   ```

3. **Prueba con una versión más nueva de Anki:**
   - Descarga la última versión desde: https://apps.ankiweb.net/

4. **Revisa los logs de Anki:**
   - Busca errores en la consola de Anki

---

**¡Sigue estos pasos y el problema debería resolverse!** 🎉
