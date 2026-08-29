const { getTenantByDomain, getTenantById } = require('../services/tenant-manager');
const { getTenantPool } = require('../services/connection-pool');

/**
 * Middleware para identificar y aprovisionar la conexión de la base de datos del tenant
 * correspondiente según la solicitud (Dominio, Subdominio o Cabecera).
 */
const tenantMiddleware = async (req, res, next) => {
    try {
        // 1. Identificar el identificador del tenant
        // Permitimos forzar un tenant vía cabecera (útil para desarrollo y pruebas)
        const headerTenantId = req.headers['x-tenant-id'];
        
        // O buscar por el dominio en la cabecera host u origin
        let domain = req.headers.host; 
        
        // En local, origin suele ser http://localhost:5173, host suele ser localhost:5000
        // Si el origen trae un subdominio diferente, lo preferimos para CORS local
        const origin = req.headers.origin; 
        if (origin) {
            try {
                const url = new URL(origin);
                domain = url.host;
            } catch(e) {}
        }

        let tenantInfo = null;

        // 2. Buscar la información del tenant en el manager
        if (headerTenantId) {
            tenantInfo = await getTenantById(headerTenantId);
        } else if (domain) {
            // Eliminar puertos (ej. localhost:5173 -> localhost)
            const cleanDomain = domain.split(':')[0];
            tenantInfo = await getTenantByDomain(cleanDomain);
        }

        // 3. Manejo de errores
        if (!tenantInfo) {
            // Para el modo transición (mientras migramos), permitimos que siga si no encuentra tenant
            // a menos que sea una ruta que requiera obligatoriamente multitenant.
            // Más adelante podemos hacer esto un error duro: return res.status(404).json({ success: false, message: 'Tenant not found' });
            req.tenant = null;
            return next();
        }

        if (tenantInfo.status !== 'active') {
            return res.status(403).json({ success: false, message: 'Tenant inactive or suspended' });
        }

        // 4. Obtener el pool de conexión dinámico para este tenant
        const pool = await getTenantPool(tenantInfo.db_name);

        if (!pool) {
            return res.status(503).json({ success: false, message: 'Database unavailable for this tenant' });
        }

        // 5. Inyectar en el request
        req.tenant = {
            id: tenantInfo.id,
            name: tenantInfo.name,
            dbName: tenantInfo.db_name,
            pool: pool
        };

        next();
    } catch (error) {
        console.error('Error en tenantMiddleware:', error);
        return res.status(500).json({ success: false, message: 'Internal server error resolving tenant' });
    }
};

module.exports = tenantMiddleware;
