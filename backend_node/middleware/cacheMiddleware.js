const { getCache, setCache } = require('../config/cache');
const { isRedisAvailable } = require('../config/redis');

/**
 * Reusable distributed cache middleware for GET routes.
 * Utiliza Redis si está activo o memoria local como fallback.
 * 
 * Usage:
 *   router.get('/some-route', cacheMiddleware(300, 'my_namespace'), controller.handler);
 * 
 * @param {number} ttl - Time to live in seconds
 * @param {string} namespace - Prefix for the cache key
 * @param {function} keyBuilder - Optional custom function(req) => string to build cache key.
 */
const cacheMiddleware = (ttl, namespace, keyBuilder = null) => {
    return async (req, res, next) => {
        // Solo cachear solicitudes GET
        if (req.method !== 'GET') return next();

        const key = keyBuilder 
            ? `nicaspot:${namespace}:${keyBuilder(req)}` 
            : `nicaspot:${namespace}:${req.originalUrl}`;

        try {
            const cached = await getCache(key);
            if (cached !== null && cached !== undefined) {
                // Cache HIT
                const cacheEngine = isRedisAvailable() ? 'HIT (redis)' : 'HIT (memory)';
                res.setHeader('X-Cache', cacheEngine);
                return res.status(200).json(cached);
            }
        } catch (err) {
            console.warn('[CacheMiddleware] Error al consultar caché:', err.message);
        }

        // Cache MISS - interceptar res.json para guardar la respuesta
        res.setHeader('X-Cache', 'MISS');
        const originalJson = res.json.bind(res);

        res.json = (body) => {
            // Solo cachear respuestas HTTP 200 exitosas
            if (res.statusCode === 200 && body && body.success !== false) {
                setCache(key, body, ttl).catch(err => {
                    console.warn(`[CacheMiddleware] Falló al guardar en caché (${key}):`, err.message);
                });
            }
            return originalJson(body);
        };

        next();
    };
};

module.exports = { cacheMiddleware };
