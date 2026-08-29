const { getCache, setCache, delCache } = require('../config/cache');
const { redisClient, isRedisAvailable } = require('../config/redis');

const SESSION_TTL = 86400 * 7; // 7 días

/**
 * Guardar sesión de usuario en Redis / Caché
 */
const cacheUserSession = async (userId, userData, ttl = SESSION_TTL) => {
    const key = `session:${userId}`;
    return await setCache(key, userData, ttl);
};

/**
 * Obtener datos de la sesión activa del usuario
 */
const getUserSession = async (userId) => {
    const key = `session:${userId}`;
    return await getCache(key);
};

/**
 * Revocar / Cerrar sesión activa (útil en logout, cambio de clave, suspensión)
 */
const invalidateUserSession = async (userId) => {
    const key = `session:${userId}`;
    await delCache(key);
};

/**
 * Lista negra de tokens revocados (para evitar reuso antes de expirar)
 */
const blacklistToken = async (token, expSeconds = 86400) => {
    const key = `blacklist:${token}`;
    return await setCache(key, { revoked: true, timestamp: Date.now() }, expSeconds);
};

const isTokenBlacklisted = async (token) => {
    const key = `blacklist:${token}`;
    const data = await getCache(key);
    return Boolean(data && data.revoked);
};

module.exports = {
    cacheUserSession,
    getUserSession,
    invalidateUserSession,
    blacklistToken,
    isTokenBlacklisted
};
