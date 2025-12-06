// Test script para verificar la conexión con AnkiConnect
import axios from 'axios';

const ANKI_CONNECT_URL = 'http://localhost:8765';

async function testAnkiConnect() {
    console.log('🧪 Iniciando pruebas de AnkiConnect...\n');

    try {
        // Test 1: Verificar versión
        console.log('1️⃣ Probando conexión...');
        const versionResponse = await axios.post(ANKI_CONNECT_URL, {
            action: 'version',
            version: 6
        });
        console.log('✅ Conectado! Versión:', versionResponse.data.result);

        // Test 2: Obtener modelos disponibles
        console.log('\n2️⃣ Obteniendo modelos disponibles...');
        const modelsResponse = await axios.post(ANKI_CONNECT_URL, {
            action: 'modelNames',
            version: 6
        });
        console.log('✅ Modelos encontrados:', modelsResponse.data.result);

        // Test 3: Obtener decks
        console.log('\n3️⃣ Obteniendo decks...');
        const decksResponse = await axios.post(ANKI_CONNECT_URL, {
            action: 'deckNames',
            version: 6
        });
        console.log('✅ Decks encontrados:', decksResponse.data.result);

        // Test 4: Crear deck de prueba
        console.log('\n4️⃣ Creando deck de prueba...');
        await axios.post(ANKI_CONNECT_URL, {
            action: 'createDeck',
            version: 6,
            params: {
                deck: 'English::Vocabulary'
            }
        });
        console.log('✅ Deck creado/verificado');

        // Test 5: Crear una tarjeta de prueba SIN audio
        console.log('\n5️⃣ Creando tarjeta de prueba (sin audio)...');
        const modelName = modelsResponse.data.result.includes('Basic') ? 'Basic' :
            modelsResponse.data.result.includes('Básico') ? 'Básico' :
                modelsResponse.data.result[0];

        const noteResponse = await axios.post(ANKI_CONNECT_URL, {
            action: 'addNote',
            version: 6,
            params: {
                note: {
                    deckName: 'English::Vocabulary',
                    modelName: modelName,
                    fields: {
                        Front: 'TEST WORD',
                        Back: '<b>Translation:</b> Palabra de prueba<br><br><b>Context:</b> Esta es una prueba<br><br><b>Example:</b> This is a test'
                    },
                    tags: ['test', 'automated'],
                    options: {
                        allowDuplicate: true
                    }
                }
            }
        });
        console.log('✅ Tarjeta creada con ID:', noteResponse.data.result);

        console.log('\n🎉 ¡Todas las pruebas pasaron exitosamente!');
        console.log('\n📝 Próximo paso: Prueba crear una tarjeta CON audio desde la aplicación');

    } catch (error) {
        console.error('\n❌ Error en las pruebas:');
        if (error.code === 'ECONNREFUSED') {
            console.error('   → Anki no está corriendo o AnkiConnect no está instalado');
            console.error('   → Solución: Abre Anki y verifica que AnkiConnect esté instalado');
        } else if (error.response?.data?.error) {
            console.error('   → Error de AnkiConnect:', error.response.data.error);
        } else {
            console.error('   →', error.message);
        }
        process.exit(1);
    }
}

testAnkiConnect();
