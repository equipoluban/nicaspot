const Redis = require('ioredis');

/**
 * Configuración de conexión a Redis para NicaSpot
 * Soporta URL de conexión (REDIS_URL para Redis Cloud / Upstash / Hostinger)
 * o parámetros individuales (REDIS_HOST, REDIS_PORT, REDIS_PASSWORD).
 */

const redisOptions = {
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: parseInt(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    db: parseInt(process.env.REDIS_DB) || 0,
    retryStrategy(times) {
        // Reconexión con retroceso exponencial hasta un máximo de 5 segundos
        const delay = Math.min(times * 150, 5000);
        return delay;
    },
    maxRetriesPerRequest: 1,
    enableReadyCheck: true,
    lazyConnect: true, // No bloquear el arranque de Node.js si Redis no está listo
    reconnectOnError(err) {
        const targetError = 'READONLY';
        if (err.message.includes(targetError)) {
            return true;
        }
        return false;
    }
};

let redisClient = null;
let redisSubscriber = null;
let isConnected = false;

try {
    if (process.env.REDIS_URL) {
        redisClient = new Redis(process.env.REDIS_URL, {
            lazyConnect: true,
            maxRetriesPerRequest: 1,
            retryStrategy: redisOptions.retryStrategy
        });
        redisSubscriber = new Redis(process.env.REDIS_URL, {
            lazyConnect: true,
            maxRetriesPerRequest: 1,
            retryStrategy: redisOptions.retryStrategy
        });
    } else {
        redisClient = new Redis(redisOptions);
        redisSubscriber = new Redis(redisOptions);
    }

    // Manejo de eventos del cliente principal
    redisClient.on('connect', () => {
        console.log('🔴 [Redis] Conectando al servidor Redis...');
    });

    redisClient.on('ready', () => {
        isConnected = true;
        console.log('✅ [Redis] Conexión establecida y lista para Caché, Sesiones y Colas.');
    });

    let warnedOnce = false;
    redisClient.on('error', (err) => {
        isConnected = false;
        if (!warnedOnce) {
            warnedOnce = true;
            if (err.code === 'ECONNREFUSED') {
                console.warn('⚠️ [Redis] Servidor Redis no disponible. Operando transparentemente en modo Fallback en memoria.');
            } else {
                console.warn('⚠️ [Redis] Aviso:', err.message);
            }
        }
    });

    redisClient.on('close', () => {
        isConnected = false;
    });

    // Manejador para el suscriptor
    redisSubscriber.on('error', () => {});

    // Intentar conectar en segundo plano sin interrumpir el arranque del servidor
    redisClient.connect().catch(() => {});
    redisSubscriber.connect().catch(() => {});

} catch (err) {
    console.warn('⚠️ [Redis] No se pudo inicializar el cliente Redis:', err.message);
    redisClient = null;
    redisSubscriber = null;
    isConnected = false;
}

const isRedisAvailable = () => {
    return isConnected && redisClient && redisClient.status === 'ready';
};

module.exports = {
    redisClient,
    redisSubscriber,
    isRedisAvailable
};
