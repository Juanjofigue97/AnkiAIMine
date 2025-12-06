// This file ensures environment variables are loaded before anything else
import dotenv from 'dotenv';
dotenv.config();

// Verify critical environment variables
if (!process.env.OPENAI_API_KEY) {
    console.error('\n❌ ERROR: OPENAI_API_KEY no está configurada');
    console.error('Por favor, añade tu API key de OpenAI en el archivo server/.env\n');
    console.error('Ejemplo:');
    console.error('OPENAI_API_KEY=sk-tu_clave_aqui\n');
    process.exit(1);
}

console.log('✅ Variables de entorno cargadas correctamente');

export default process.env;
