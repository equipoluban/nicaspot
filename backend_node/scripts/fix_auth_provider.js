const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixSchema() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST || '127.0.0.1',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'nicaspot_db'
    });

    try {
        console.log("Añadiendo columna auth_provider a nicaspot_db...");
        await pool.query("ALTER TABLE users ADD COLUMN auth_provider VARCHAR(50) DEFAULT 'email'");
        console.log("✅ Columna auth_provider añadida exitosamente en producción (nicaspot_db).");

        // También arreglar el sandbox (tenant_1) si existe
        try {
            await pool.query("ALTER TABLE tenant_1.users ADD COLUMN auth_provider VARCHAR(50) DEFAULT 'email'");
            console.log("✅ Columna auth_provider añadida en tenant_1.");
        } catch (err) {
            console.log("tenant_1 no existe o ya tiene la columna.");
        }
    } catch (err) {
        if (err.code === 'ER_DUP_FIELDNAME') {
            console.log("La columna auth_provider ya existe.");
        } else {
            console.error("Error al alterar la tabla:", err.message);
        }
    } finally {
        await pool.end();
    }
}

fixSchema();
