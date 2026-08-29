/**
 * Frontend API cache — prevents duplicate GET requests within a short window.
 * 
 * This is a simple in-memory Map that stores GET responses for 30 seconds.
 * If the same URL is requested again within 30s, it returns the cached promise
 * directly — no network round-trip.
 * 
 * Works great for:
 * - Dashboard data that multiple components might fetch
 * - Catalog lists loaded on navigation
 * - Product lists
 */

const cache = new Map();
const DEFAULT_TTL = 30 * 1000; // 30 seconds in ms

/**
 * Get a cached response or null if expired/missing.
 * @param {string} key - Cache key (typically the URL)
 * @returns {any|null}
 */
export const getCached = (key) => {
    const entry = cache.get(key);
    if (!entry) return null;
    
    if (Date.now() > entry.expiresAt) {
        cache.delete(key);
        return null;
    }
    
    return entry.data;
};

/**
 * Store a response in the cache.
 * @param {string} key 
 * @param {any} data 
 * @param {number} ttl - Time to live in milliseconds (default 30s)
 */
export const setCached = (key, data, ttl = DEFAULT_TTL) => {
    cache.set(key, {
        data,
        expiresAt: Date.now() + ttl
    });
};

/**
 * Invalidate a cache entry or all entries with a given prefix.
 * @param {string} keyOrPrefix 
 */
export const invalidateCache = (keyOrPrefix) => {
    if (cache.has(keyOrPrefix)) {
        cache.delete(keyOrPrefix);
        return;
    }
    // Prefix invalidation
    for (const key of cache.keys()) {
        if (key.startsWith(keyOrPrefix)) {
            cache.delete(key);
        }
    }
};

/** Clear the entire cache (e.g., on logout) */
export const clearCache = () => cache.clear();

/** Cache TTL presets in ms */
export const CACHE_TTL = {
    SHORT: 30 * 1000,      // 30s - frequently changing data
    MEDIUM: 60 * 1000,     // 1 min - moderate change frequency
    LONG: 5 * 60 * 1000,   // 5 min - slow-changing data (palettes, themes)
};
