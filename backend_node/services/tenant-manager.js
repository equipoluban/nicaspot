const registryPool = require('../config/tenant-registry');
const { getCache, setCache } = require('../config/cache');

const TENANT_CACHE_TTL = 300; // 5 minutos según requerimiento

/**
 * Resuelve un tenant basado en el dominio o subdominio.
 * Busca primero en caché (Redis), si no, en la base de datos de registro.
 * 
 * @param {string} domain - El dominio a buscar (ej: mitienda.nicaspotni.com)
 * @returns {Promise<Object|null>} - Objeto tenant o null si no existe
 */
const getTenantByDomain = async (domain) => {
    if (!domain) return null;
    
    // Limpiar puerto del dominio si viene (localhost:5173 -> localhost)
    const cleanDomain = domain.split(':')[0];
    const cacheKey = `tenant_domain:${cleanDomain}`;

    // 1. Intentar desde caché
    const cachedTenant = await getCache(cacheKey);
    if (cachedTenant) {
        return cachedTenant;
    }

    // 2. Buscar en base de datos registry
    try {
        const [rows] = await registryPool.execute(`
            SELECT t.id, t.name, t.db_name, t.status 
            FROM tenants t
            JOIN tenant_domains td ON t.id = td.tenant_id
            WHERE td.domain = ?
        `, [cleanDomain]);

        if (rows.length === 0) {
            return null; // No existe
        }

        const tenant = rows[0];

        // 3. Guardar en caché
        await setCache(cacheKey, tenant, TENANT_CACHE_TTL);
        
        return tenant;
    } catch (error) {
        console.error('Error al resolver tenant por dominio:', error);
        throw error;
    }
};

/**
 * Resuelve un tenant por su ID (útil para validación por Header X-Tenant-Id en desarrollo o endpoints internos)
 */
const getTenantById = async (tenantId) => {
    if (!tenantId) return null;

    const cacheKey = `tenant_id:${tenantId}`;

    const cachedTenant = await getCache(cacheKey);
    if (cachedTenant) {
        return cachedTenant;
    }

    try {
        const [rows] = await registryPool.execute(`
            SELECT id, name, db_name, status 
            FROM tenants 
            WHERE id = ?
        `, [tenantId]);

        if (rows.length === 0) {
            return null;
        }

        const tenant = rows[0];
        await setCache(cacheKey, tenant, TENANT_CACHE_TTL);
        
        return tenant;
    } catch (error) {
        console.error('Error al resolver tenant por ID:', error);
        throw error;
    }
};

module.exports = {
    getTenantByDomain,
    getTenantById
};
