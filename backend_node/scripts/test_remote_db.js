const mysql = require('mysql2/promise');

async function testRemoteConnection() {
    console.log("Probando conexión remota al VPS...");
    try {
        const pool = mysql.createPool({
            host: '2.25.100.67',
            port: 3306,
            user: 'root',
            password: 'root_password_seguro_cambiar',
            database: 'nicaspot_db',
            connectTimeout: 5000
        });

        const [rows] = await pool.query('SELECT 1 + 1 AS result');
        console.log("Conexión EXITOSA al servidor MySQL del VPS.");
        
        // Ahora probaremos si tenemos permisos para crear bases de datos (sandbox)
        try {
            await pool.query('CREATE DATABASE IF NOT EXISTS registry_sandbox_db');
            console.log("Permisos de creación de bases de datos CONFIRMADOS.");
        } catch (err) {
            console.error("Error al crear base de datos (Falta de permisos):", err.message);
        }
        
        process.exit(0);
    } catch (error) {
        console.error("Error de conexión remota:", error.message);
        process.exit(1);
    }
}

testRemoteConnection();
