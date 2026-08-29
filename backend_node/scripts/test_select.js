const mysql = require('mysql2/promise');
require('dotenv').config();

async function testSelect() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST || '127.0.0.1',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'nicaspot_db'
    });

    try {
        const [users] = await pool.query('SELECT id, name, email FROM users');
        console.log(`Hay ${users.length} usuarios en total.`);
        
        const [catalogs] = await pool.query('SELECT id, name, user_id FROM catalogs');
        console.log(`Hay ${catalogs.length} catálogos en total.`);
    } catch (err) {
        console.error(err);
    } finally {
        await pool.end();
    }
}

testSelect();
