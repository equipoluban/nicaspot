const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// Pool exclusivo para la base de datos de registro (donde viven los tenants)
const registryPool = mysql.createPool({
    host: process.env.REGISTRY_DB_HOST || '127.0.0.1',
    port: process.env.REGISTRY_DB_PORT || 3307, // Using 3307 locally based on our docker-compose exposed port if run locally outside docker, but inside docker it's 3306. We'll rely on ENV.
    user: process.env.REGISTRY_DB_USER || 'root',
    password: process.env.REGISTRY_DB_PASSWORD || '',
    database: process.env.REGISTRY_DB_NAME || 'registry_db',
    waitForConnections: true,
    connectionLimit: 10, // Pocas conexiones requeridas para el registro
    queueLimit: 0,
    connectTimeout: 10000,
});

// Test connection
registryPool.getConnection()
    .then(connection => {
        void('Conexión exitosa a la base de datos de REGISTRO (registry_db).');
        connection.release();
    })
    .catch(err => {
        console.error('Error al conectar a registry_db:', err.message);
    });

module.exports = registryPool;
