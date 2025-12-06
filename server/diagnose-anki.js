// Script de diagnóstico completo para AnkiConnect
import axios from 'axios';

const ANKI_CONNECT_URL = 'http://localhost:8765';

console.log('🔍 DIAGNÓSTICO DE ANKICONNECT\n');
console.log('═'.repeat(60));

async function checkAnkiStatus() {
    console.log('\n1️⃣ Verificando si Anki está corriendo...\n');

    try {
        // Test básico de conexión
        const response = await axios.post(ANKI_CONNECT_URL, {
            action: 'version',
            version: 6
        }, {
            timeout: 3000
        });

        if (response.data && response.data.result !== undefined) {
            console.log('✅ Anki está corriendo');
            console.log(`   Versión de AnkiConnect: ${response.data.result}`);
            return true;
        } else {
            console.log('❌ Respuesta inesperada de Anki');
            console.log('   Respuesta:', JSON.stringify(response.data));
            return false;
        }
    } catch (error) {
        console.log('❌ No se puede conectar a Anki\n');

        if (error.code === 'ECONNREFUSED') {
            console.log('📋 DIAGNÓSTICO:');
            console.log('   → Anki NO está abierto o AnkiConnect NO está instalado\n');
            console.log('🔧 SOLUCIONES:');
            console.log('   1. Abre Anki Desktop');
            console.log('   2. Instala AnkiConnect:');
            console.log('      - Tools → Add-ons → Get Add-ons');
            console.log('      - Código: 2055492159');
            console.log('      - Reinicia Anki');
        } else if (error.code === 'ECONNRESET') {
            console.log('📋 DIAGNÓSTICO:');
            console.log('   → Anki cerró la conexión (CORS o configuración incorrecta)\n');
            console.log('🔧 SOLUCIONES:');
            console.log('   1. Configura CORS en AnkiConnect:');
            console.log('      - Tools → Add-ons → AnkiConnect → Config');
            console.log('      - Agrega a webCorsOriginList:');
            console.log('        ["http://localhost", "http://localhost:3001", "http://localhost:5173"]');
            console.log('   2. Reinicia Anki completamente');
        } else if (error.code === 'ETIMEDOUT') {
            console.log('📋 DIAGNÓSTICO:');
            console.log('   → Timeout - Anki está muy lento o bloqueado\n');
            console.log('🔧 SOLUCIONES:');
            console.log('   1. Cierra y abre Anki');
            console.log('   2. Verifica que no haya procesos de Anki colgados');
        } else {
            console.log('📋 ERROR DESCONOCIDO:');
            console.log('   Código:', error.code);
            console.log('   Mensaje:', error.message);
        }

        console.log('\n═'.repeat(60));
        console.log('❌ PRUEBA FALLIDA - Soluciona los problemas arriba y vuelve a intentar');
        console.log('═'.repeat(60));
        return false;
    }
}

async function checkCORS() {
    console.log('\n2️⃣ Verificando configuración de CORS...\n');

    try {
        // Intentar desde diferentes orígenes
        const response = await axios.post(ANKI_CONNECT_URL, {
            action: 'version',
            version: 6
        }, {
            headers: {
                'Origin': 'http://localhost:5173'
            }
        });

        console.log('✅ CORS configurado correctamente');
        return true;
    } catch (error) {
        if (error.response?.status === 403) {
            console.log('❌ CORS NO configurado\n');
            console.log('🔧 SOLUCIÓN:');
            console.log('   1. Abre Anki');
            console.log('   2. Tools → Add-ons → AnkiConnect → Config');
            console.log('   3. Pega esta configuración:\n');
            console.log('   {');
            console.log('     "webCorsOriginList": [');
            console.log('       "http://localhost",');
            console.log('       "http://localhost:3001",');
            console.log('       "http://localhost:5173"');
            console.log('     ]');
            console.log('   }\n');
            console.log('   4. Reinicia Anki');
            return false;
        }
        return true; // Otros errores no son de CORS
    }
}

async function checkModels() {
    console.log('\n3️⃣ Verificando modelos de tarjetas...\n');

    try {
        const response = await axios.post(ANKI_CONNECT_URL, {
            action: 'modelNames',
            version: 6
        });

        const models = response.data.result;
        console.log(`✅ ${models.length} modelos encontrados:`);
        models.forEach(model => console.log(`   - ${model}`));

        // Verificar si hay un modelo Basic
        const hasBasic = models.some(m =>
            m === 'Basic' ||
            m === 'Básico' ||
            m.includes('Basic')
        );

        if (hasBasic) {
            console.log('\n✅ Modelo "Basic" encontrado - Perfecto!');
        } else {
            console.log('\n⚠️  No se encontró modelo "Basic"');
            console.log(`   Se usará: ${models[0]}`);
        }

        return true;
    } catch (error) {
        console.log('❌ Error al obtener modelos:', error.message);
        return false;
    }
}

async function checkDecks() {
    console.log('\n4️⃣ Verificando decks...\n');

    try {
        const response = await axios.post(ANKI_CONNECT_URL, {
            action: 'deckNames',
            version: 6
        });

        const decks = response.data.result;
        console.log(`✅ ${decks.length} decks encontrados`);

        // Verificar si existen los decks del proyecto
        const hasEnglish = decks.some(d => d.startsWith('English'));
        if (hasEnglish) {
            console.log('   ✅ Decks de English encontrados:');
            decks.filter(d => d.startsWith('English')).forEach(d =>
                console.log(`      - ${d}`)
            );
        } else {
            console.log('   ℹ️  No hay decks de English (se crearán automáticamente)');
        }

        return true;
    } catch (error) {
        console.log('❌ Error al obtener decks:', error.message);
        return false;
    }
}

async function testCreateCard() {
    console.log('\n5️⃣ Probando creación de tarjeta...\n');

    try {
        // Obtener modelo
        const modelsResponse = await axios.post(ANKI_CONNECT_URL, {
            action: 'modelNames',
            version: 6
        });

        const models = modelsResponse.data.result;
        const modelName = models.includes('Basic') ? 'Basic' :
            models.includes('Básico') ? 'Básico' :
                models[0];

        // Crear deck
        await axios.post(ANKI_CONNECT_URL, {
            action: 'createDeck',
            version: 6,
            params: { deck: 'English::Test' }
        });

        // Crear tarjeta de prueba
        const noteResponse = await axios.post(ANKI_CONNECT_URL, {
            action: 'addNote',
            version: 6,
            params: {
                note: {
                    deckName: 'English::Test',
                    modelName: modelName,
                    fields: {
                        Front: '🧪 TEST CARD - Puedes eliminar esta tarjeta',
                        Back: 'Esta tarjeta fue creada por el script de diagnóstico.<br>Puedes eliminarla de Anki.'
                    },
                    tags: ['test', 'diagnostic'],
                    options: {
                        allowDuplicate: true
                    }
                }
            }
        });

        const noteId = noteResponse.data.result;
        console.log(`✅ Tarjeta de prueba creada exitosamente!`);
        console.log(`   ID: ${noteId}`);
        console.log(`   Deck: English::Test`);
        console.log(`   Modelo: ${modelName}`);
        console.log('\n   ℹ️  Puedes eliminar esta tarjeta de prueba en Anki');

        return true;
    } catch (error) {
        console.log('❌ Error al crear tarjeta de prueba');
        console.log('   Error:', error.response?.data?.error || error.message);
        return false;
    }
}

async function runDiagnostics() {
    const results = {
        connection: false,
        cors: false,
        models: false,
        decks: false,
        createCard: false
    };

    // Test 1: Conexión
    results.connection = await checkAnkiStatus();
    if (!results.connection) {
        return results;
    }

    // Test 2: CORS
    results.cors = await checkCORS();

    // Test 3: Modelos
    results.models = await checkModels();

    // Test 4: Decks
    results.decks = await checkDecks();

    // Test 5: Crear tarjeta
    results.createCard = await testCreateCard();

    // Resumen
    console.log('\n═'.repeat(60));
    console.log('📊 RESUMEN DEL DIAGNÓSTICO');
    console.log('═'.repeat(60));
    console.log(`Conexión:          ${results.connection ? '✅' : '❌'}`);
    console.log(`CORS:              ${results.cors ? '✅' : '⚠️'}`);
    console.log(`Modelos:           ${results.models ? '✅' : '❌'}`);
    console.log(`Decks:             ${results.decks ? '✅' : '❌'}`);
    console.log(`Crear tarjeta:     ${results.createCard ? '✅' : '❌'}`);
    console.log('═'.repeat(60));

    const allPassed = Object.values(results).every(r => r);

    if (allPassed) {
        console.log('\n🎉 ¡TODO ESTÁ FUNCIONANDO CORRECTAMENTE!');
        console.log('   Puedes usar la aplicación sin problemas.');
    } else {
        console.log('\n⚠️  HAY PROBLEMAS QUE NECESITAN ATENCIÓN');
        console.log('   Revisa los errores arriba y aplica las soluciones sugeridas.');
    }
    console.log('═'.repeat(60) + '\n');

    return results;
}

// Ejecutar diagnóstico
runDiagnostics().catch(error => {
    console.error('\n💥 Error fatal en el diagnóstico:', error);
    process.exit(1);
});
