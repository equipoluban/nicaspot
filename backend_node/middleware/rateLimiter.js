const rateLimit = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');
const { redisClient, isRedisAvailable } = require('../config/redis');

/**
 * Función auxiliar para generar un Store de Redis resiliente.
 * Si Redis está activo, distribuye los límites entre todos los procesos;
 * de lo contrario, utiliza el almacenamiento en memoria por defecto.
 */
const createLimiterStore = (prefix) => {
    try {
        if (redisClient && isRedisAvailable() && redisClient.status === 'ready') {
            return new RedisStore({
                sendCommand: (...args) => redisClient.call(...args),
                prefix: `nicaspot:rl:${prefix}:`
            });
        }
    } catch (e) {
        console.warn(`[RateLimiter] Error inicializando RedisStore para ${prefix}, usando fallback en memoria:`, e.message);
    }
    return undefined; // Fallback automático a MemoryStore
};

/**
 * Standard API limiter - para todas las rutas autenticadas
 * 500 peticiones por cada 15 minutos por IP (Aumentado para SPA en modo dev/admin intensivo)
 */
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
    store: createLimiterStore('api'),
    message: {
        success: false,
        message: 'Demasiadas solicitudes desde esta IP. Por favor intenta de nuevo en 15 minutos.',
        data: null
    }
});

/**
 * Public routes limiter - para catálogos y tiendas públicas visitadas por clientes finales
 * 800 peticiones por cada 15 minutos por IP
 */
const publicLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 400,
    standardHeaders: true,
    legacyHeaders: false,
    store: createLimiterStore('public'),
    message: {
        success: false,
        message: 'Demasiadas solicitudes. Por favor intenta más tarde.',
        data: null
    }
});

/**
 * Auth limiter - estricto, para prevenir ataques de fuerza bruta
 * 15 intentos por cada 15 minutos por IP
 */
const authLimiter = process.env.NODE_ENV === 'production' ? rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true, // No penalizar accesos válidos
    store: createLimiterStore('auth'),
    message: {
        success: false,
        message: 'Demasiados intentos de acceso fallidos. Por favor espera 15 minutos antes de intentarlo de nuevo.',
        data: null
    }
}) : (req, res, next) => next();

/**
 * Upload limiter - para endpoints de subida de medios
 * 40 subidas por cada 15 minutos por IP
 */
const uploadLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 40,
    standardHeaders: true,
    legacyHeaders: false,
    store: createLimiterStore('upload'),
    message: {
        success: false,
        message: 'Límite de subidas alcanzado. Por favor espera 15 minutos.',
        data: null
    }
});

module.exports = { apiLimiter, publicLimiter, authLimiter, uploadLimiter };
