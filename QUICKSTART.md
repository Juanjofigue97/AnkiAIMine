# 🚀 Inicio Rápido

## Configuración (Solo la primera vez)

### 1️⃣ Instalar AnkiConnect
```
1. Abre Anki
2. Tools → Add-ons → Get Add-ons
3. Código: 2055492159
4. Reinicia Anki
```

### 2️⃣ Configurar OpenAI API Key
```
1. Abre: server/.env
2. Edita: OPENAI_API_KEY=tu_clave_aqui
3. Guarda el archivo
```

## Uso Diario

### Iniciar el Sistema
```bash
# 1. Abre Anki (siempre primero)
# 2. Abre una terminal en la carpeta del proyecto
# 3. Ejecuta:
npm run dev
```

### Acceder a la Aplicación
```
Frontend: http://localhost:5173
Backend:  http://localhost:3001
```

## Detener el Sistema
```
Presiona: Ctrl + C (en la terminal)
```

## Tips

✅ **Siempre abre Anki primero**
✅ Verifica que diga "Conectado correctamente" en la página de inicio
✅ Si hay error de API, revisa tu API Key en server/.env
✅ Los audios se guardan en server/uploads/

---

📚 Para más detalles ver: SETUP.md
🏗️ Para ver la estructura: PROJECT_STRUCTURE.md
