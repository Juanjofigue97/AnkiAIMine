# ⚙️ Configuración Inicial

## 1. Instalar AnkiConnect

1. Abre Anki
2. Ve a `Tools` → `Add-ons` → `Get Add-ons`
3. Ingresa el código: **2055492159**
4. Haz clic en `OK`
5. **Reinicia Anki**

## 2. Configurar OpenAI API Key

1. Si no tienes una API Key de OpenAI:
   - Ve a https://platform.openai.com/api-keys
   - Inicia sesión o crea una cuenta
   - Haz clic en "Create new secret key"
   - Copia la clave (solo se muestra una vez)

2. Configurar en el proyecto:
   - Abre el archivo `server/.env`
   - Reemplaza la línea `OPENAI_API_KEY=` con:
     ```
     OPENAI_API_KEY=tu_clave_aqui
     ```
   - Guarda el archivo

## 3. Verificar la Instalación

1. Abre una terminal en la carpeta del proyecto

2. Ejecuta:
   ```bash
   npm run dev
   ```

3. Deberías ver:
   - ✓ Backend corriendo en http://localhost:3001
   - ✓ Frontend corriendo en http://localhost:5173

4. Abre tu navegador en http://localhost:5173

5. En la página de inicio, verifica que diga:
   - ✓ "Conectado correctamente" (estado de Anki)

## 4. Problemas Comunes

### Anki no se conecta
- Asegúrate de que Anki esté **abierto**
- Verifica que AnkiConnect esté instalado en Anki
- Reinicia Anki

### Error "Invalid API Key"
- Verifica que copiaste correctamente la API Key
- No debe tener espacios antes o después
- Debe empezar con "sk-"

### Puerto en uso
Si ves un error de puerto en uso:
- Cambia el puerto en `server/.env`: `PORT=3002`
- O cierra la aplicación que esté usando el puerto 3001

## 5. Primer Uso

1. Ve a **Texto a Tarjeta**
2. Pega este texto de ejemplo:
   ```
   The ephemeral beauty of cherry blossoms reminds us to appreciate the fleeting moments in life.
   ```
3. En "Palabra o Frase a Estudiar" escribe: `ephemeral`
4. Haz clic en "Crear Tarjeta de Anki"
5. ¡Abre Anki y verifica que la tarjeta se haya creado!

---

¿Todo funcionando? ¡Comienza a aprender inglés! 🚀
