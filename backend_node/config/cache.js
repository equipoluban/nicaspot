const NodeCache = require('node-cache');
const { redisClient, isRedisAvailable } = require('./redis');

/**
 * Cache en memoria local (Fallback de alta velocidad)
 */
const localCache = new NodeCache({
    stdTTL: 300,        // 5 minutos por defecto
    checkperiod: 60,    // Limpieza cada 60 segundos
    useClones: false
});

// TTL Constants (en segundos)
const CACHE_TTL = {
    PUBLIC_CATALOG: 300,    // 5 min - Páginas de catálogos públicos (alta concurrencia)
    PUBLIC_PRODUCTS: 180,   // 3 min - Listas de productos públicos
    PALETTES: 3600,         // 1 hora - Paletas de colores
    THEMES: 3600,           // 1 hora - Plantillas / Temas
    USER_CATALOGS: 60,      // 1 min - Listado de catálogos en dashboard
    SESSION: 86400 * 7,     // 7 días - Sesión activa del usuario
};

/**
 * Construir clave de caché estándar
 * @param {string} namespace
 * @param {...string} parts
 */
const cacheKey = (namespace, ...parts) => `nicaspot:${namespace}:${parts.join(':')}`;

/**
 * Obtener valor de la caché (Redis primero, fallback a memoria)
 */
const getCache = async (key) => {
    try {
        if (isRedisAvailable()) {
            const data = await redisClient.get(key);
            if (data !== null) {
                return JSON.parse(data);
            }
            return null;
        }
    } catch (err) {
        console.warn(`[Cache] Error leyendo Redis key ${key}:`, err.message);
    }
    // Fallback a memoria local
    return localCache.get(key) || null;
};

/**
 * Guardar valor en la caché
 */
const setCache = async (key, value, ttl = 300) => {
    try {
        if (isRedisAvailable()) {
            await redisClient.set(key, JSON.stringify(value), 'EX', ttl);
            return true;
        }
    } catch (err) {
        console.warn(`[Cache] Error escribiendo Redis key ${key}:`, err.message);
    }
    // Fallback a memoria local
    localCache.set(key, value, ttl);
    return true;
};

/**
 * Eliminar una clave específica
 */
const delCache = async (key) => {
    try {
        if (isRedisAvailable()) {
            await redisClient.del(key);
        }
    } catch (err) {
        console.warn(`[Cache] Error borrando Redis key ${key}:`, err.message);
    }
    localCache.del(key);
};

/**
 * Invalidar todas las claves que coincidan con un prefijo (ej. 'public_catalog', 'public_products')
 */
const invalidateByPrefix = async (prefix) => {
    let count = 0;
    const formattedPrefix = prefix.startsWith('nicaspot:') ? prefix : `nicaspot:${prefix}`;

    // 1. Invalidar en Redis usando SCAN (sin bloquear el servidor)
    try {
        if (isRedisAvailable()) {
            let cursor = '0';
            do {
                const [nextCursor, keys] = await redisClient.scan(cursor, 'MATCH', `${formattedPrefix}*`, 'COUNT', 100);
                cursor = nextCursor;
                if (keys && keys.length > 0) {
                    await redisClient.del(keys);
                    count += keys.length;
                }
            } while (cursor !== '0');
        }
    } catch (err) {
        console.warn(`[Cache] Error invalidando prefijo en Redis (${prefix}):`, err.message);
    }

    // 2. Invalidar también en la memoria local
    const localKeys = localCache.keys().filter(k => k.startsWith(prefix) || k.startsWith(formattedPrefix));
    if (localKeys.length > 0) {
        localCache.del(localKeys);
        count += localKeys.length;
    }

    return count;
};

module.exports = {
    cache: localCache, // Retrocompatibilidad síncrona
    getCache,
    setCache,
    delCache,
    invalidateByPrefix,
    CACHE_TTL,
    cacheKey
};
