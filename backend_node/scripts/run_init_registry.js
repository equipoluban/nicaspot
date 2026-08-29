const mysql = require('mysql2/promise');
require('dotenv').config(); // Usa el .env de backend_node por defecto

async function initRegistry() {
    const registryPool = mysql.createPool({
        host: process.env.REGISTRY_DB_HOST || '127.0.0.1',
        port: process.env.REGISTRY_DB_PORT || 3307,
        user: process.env.REGISTRY_DB_USER || 'root',
        password: process.env.REGISTRY_DB_PASSWORD || '',
        multipleStatements: true
    });

    const dbName = process.env.REGISTRY_DB_NAME || 'registry_db';
    
    const sql = `
        CREATE DATABASE IF NOT EXISTS \`${dbName}\`;
        USE \`${dbName}\`;

        CREATE TABLE IF NOT EXISTS tenants (
            id VARCHAR(36) PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            db_name VARCHAR(100) NOT NULL UNIQUE,
            status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS tenant_domains (
            id INT AUTO_INCREMENT PRIMARY KEY,
            tenant_id VARCHAR(36) NOT NULL,
            domain VARCHAR(255) NOT NULL UNIQUE,
            is_primary BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
        );
    `;

    try {
        console.log("Inicializando base de datos de registro (registry_db)...");
        await registryPool.query(sql);
        console.log("✅ Tablas de tenants creadas exitosamente.");
    } catch (err) {
        console.error("Error al inicializar registry_db:", err);
    } finally {
        await registryPool.end();
    }
}

initRegistry();
