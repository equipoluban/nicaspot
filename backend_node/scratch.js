const mysql = require('mysql2/promise');
require('dotenv').config();

async function check() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST || '127.0.0.1',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'nicaspot_db'
    });

    try {
        const [tables] = await pool.query('SHOW TABLES');
        void("TABLES:", tables);
        const [rows] = await pool.query('DESCRIBE categories');
        void("CATEGORIES SCHEMA:", rows);
    } catch (err) {
        console.error("ERROR:", err.message);
    }
    process.exit(0);
}

check();

