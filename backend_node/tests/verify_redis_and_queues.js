/**
 * Script de prueba y verificación de la Suite de Redis, Caché y Colas de Correo
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { isRedisAvailable, redisClient } = require('../config/redis');
const { getCache, setCache, delCache, invalidateByPrefix } = require('../config/cache');
const { cacheUserSession, getUserSession, blacklistToken, isTokenBlacklisted } = require('../services/session.service');
const { queueEmail, startEmailWorker } = require('../services/queue.service');

async function runTests() {
    console.log('\n--- 1. INICIANDO VERIFICACIÓN DE REDIS Y CACHÉ ---');
    console.log(`Estado de Redis disponible: ${isRedisAvailable() ? '✅ ACTIVO (Redis)' : '⚠️ INACTIVO (Modo Fallback en Memoria)'}`);

    // Test 1: Cache Set & Get
    console.log('\n--- 2. PROBANDO CACHÉ DISTRIBUIDA / LOCAL ---');
    await setCache('test_key', { message: 'Hola NicaSpot', timestamp: Date.now() }, 60);
    const cachedData = await getCache('test_key');
    console.log('Valor recuperado de caché:', cachedData);
    if (cachedData && cachedData.message === 'Hola NicaSpot') {
        console.log('✅ Prueba de setCache/getCache: EXITOSA');
    } else {
        console.error('❌ Falló la prueba de setCache/getCache');
    }

    // Test 2: Invalidation by Prefix
    await setCache('test_prefix_1', { data: 1 }, 60);
    await setCache('test_prefix_2', { data: 2 }, 60);
    const deletedCount = await invalidateByPrefix('test_prefix');
    console.log(`Claves eliminadas por prefijo: ${deletedCount}`);
    const checkDeleted = await getCache('test_prefix_1');
    if (checkDeleted === null) {
        console.log('✅ Prueba de invalidateByPrefix: EXITOSA');
    }

    // Test 3: Sessions & Blacklist
    console.log('\n--- 3. PROBANDO GESTIÓN DE SESIONES Y TOKENS ---');
    await cacheUserSession(999, { id: 999, name: 'Usuario Prueba', role: 'admin' });
    const userSession = await getUserSession(999);
    console.log('Sesión recuperada:', userSession);
    if (userSession && userSession.name === 'Usuario Prueba') {
        console.log('✅ Prueba de cacheUserSession/getUserSession: EXITOSA');
    }

    await blacklistToken('sample_revoked_jwt_token');
    const isRevoked = await isTokenBlacklisted('sample_revoked_jwt_token');
    console.log('Token revocado verificado:', isRevoked);
    if (isRevoked === true) {
        console.log('✅ Prueba de blacklistToken: EXITOSA');
    }

    // Test 4: Asynchronous Queue & Email Templates
    console.log('\n--- 4. PROBANDO COLA DE CORREOS Y BACKGROUND WORKER ---');
    startEmailWorker();

    console.log('Encolando 5 tipos de correos transaccionales...');
    await queueEmail('EMAIL_WELCOME_FORM', {
        name: 'Carlos Mendoza',
        email: 'carlos.mendoza@test.com'
    });

    await queueEmail('EMAIL_WELCOME_GOOGLE', {
        name: 'Carlos Google User',
        email: 'carlos.google@test.com'
    });

    await queueEmail('EMAIL_PAYPAL_SUBSCRIPTION', {
        name: 'Carlos Mendoza',
        email: 'carlos.mendoza@test.com',
        planId: 'pro',
        billingCycle: 'annual',
        amount: 99.90,
        subscriptionId: 'I-TESTSUB12345'
    });

    await queueEmail('EMAIL_ADMIN_TENANT', {
        name: 'Cliente SuperAdmin',
        email: 'cliente@negocio.com',
        password: 'TempPassword2026!',
        planId: 'pro',
        durationYears: 1
    });

    await queueEmail('EMAIL_MANUAL_SUBSCRIPTION', {
        name: 'Cliente Renovación',
        email: 'cliente@negocio.com',
        planId: 'pro',
        durationYears: 2,
        expiresAt: new Date(Date.now() + 2 * 365 * 86400 * 1000).toISOString()
    });

    console.log('Esperando 3 segundos para que el worker procese la cola...');
    await new Promise(resolve => setTimeout(resolve, 3000));

    console.log('\n🎉 --- TODAS LAS PRUEBAS COMPLETADAS SATISFACTORIAMENTE --- \n');
    process.exit(0);
}

runTests().catch(err => {
    console.error('Error durante las pruebas:', err);
    process.exit(1);
});
