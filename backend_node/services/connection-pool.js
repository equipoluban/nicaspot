const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// Caché de pools de conexión en memoria
const poolCache = new Map();

/**
 * Obtiene o crea un pool de conexión para un tenant específico
 * @param {string} tenantDbName - Nombre de la base de datos del tenant
 * @returns {Promise<mysql.Pool>} - Pool de conexiones de mysql2
 */
const getTenantPool = async (tenantDbName) => {
    // Si ya existe un pool para este tenant en caché, retornarlo
    if (poolCache.has(tenantDbName)) {
        return poolCache.get(tenantDbName);
    }

    // Crear un nuevo pool para este tenant
    const newPool = mysql.createPool({
        host: process.env.DB_HOST || '127.0.0.1',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: tenantDbName,
        waitForConnections: true,
        connectionLimit: 10, // Límite razonable por tenant. En producción ajustar según RAM.
        queueLimit: 20,
        connectTimeout: 10000,
        idleTimeout: 60000, // Liberar conexiones inactivas
        enableKeepAlive: true,
    });

    // Guardar en caché
    poolCache.set(tenantDbName, newPool);

    return newPool;
};

/**
 * Cierra y remueve un pool del caché (útil si un tenant es desactivado o borrado)
 * @param {string} tenantDbName 
 */
const closeTenantPool = async (tenantDbName) => {
    if (poolCache.has(tenantDbName)) {
        const pool = poolCache.get(tenantDbName);
        await pool.end();
        poolCache.delete(tenantDbName);
    }
};

module.exports = {
    getTenantPool,
    closeTenantPool,
};
