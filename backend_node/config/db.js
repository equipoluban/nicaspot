const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3308,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'nicaspot_db',
    waitForConnections: true,
    connectionLimit: 25,        // Increased for SaaS concurrency
    queueLimit: 50,             // Queue up to 50 requests before rejecting
    connectTimeout: 10000,      // 10s connection timeout
    idleTimeout: 60000,         // Release idle connections after 60s
    enableKeepAlive: true,      // Keep connections alive
    keepAliveInitialDelay: 0,
});

// Probar la conexión
pool.getConnection()
    .then(connection => {
        void('Conexión exitosa a la base de datos de MySQL.');
        connection.release();
    })
    .catch(err => {
        console.error('Error al conectar a la base de datos:', err.message);
    });

module.exports = pool;
